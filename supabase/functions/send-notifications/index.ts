// Supabase Edge Function: sends HSS Parents push notifications.
//   {type:"diary", id}  -> called by the SMS app right after a teacher posts
//   {type:"fee"}        -> called daily by the cron job (needs x-cron-secret)
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
webpush.setVapidDetails(
  Deno.env.get("VAPID_SUBJECT") ?? "mailto:school@example.com",
  Deno.env.get("VAPID_PUBLIC_KEY")!,
  Deno.env.get("VAPID_PRIVATE_KEY")!,
);

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret",
};
const json = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...cors, "Content-Type": "application/json" } });

function normalizePhone(p: string | undefined): string {
  const d = String(p ?? "").replace(/\D/g, "");
  if (d.startsWith("92") && d.length >= 12) return d;
  if (d.startsWith("0")) return "92" + d.slice(1);
  if (d.length === 10 && d.startsWith("3")) return "92" + d;
  return d;
}
async function getJson(key: string) {
  const { data } = await sb.from("kv_store").select("value").eq("key", key).maybeSingle();
  try { return data ? JSON.parse(data.value) : null; } catch { return null; }
}
async function setJson(key: string, v: unknown) {
  await sb.from("kv_store").upsert({ key, value: JSON.stringify(v), updated_at: new Date().toISOString() });
}

// Sends one message to every device registered for a phone number.
async function pushTo(subs: any[], phone: string, payload: object): Promise<number> {
  let sent = 0;
  for (const s of subs.filter((x) => x.phone === phone)) {
    try {
      await webpush.sendNotification(s.subscription, JSON.stringify(payload));
      sent++;
    } catch (e: any) {
      if (e?.statusCode === 404 || e?.statusCode === 410) {
        await sb.from("push_subscriptions").delete().eq("endpoint", s.endpoint);
      }
    }
  }
  return sent;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const body = await req.json();
    const students = ((await getJson("sms-students")) ?? []).filter((s: any) => (s.status ?? "active") !== "inactive");
    const { data: subs } = await sb.from("push_subscriptions").select("*");
    const allSubs = subs ?? [];

    if (body.type === "diary") {
      const diary = (await getJson("sms-diary")) ?? [];
      const entry = diary.find((d: any) => d.id === body.id);
      if (!entry) return json({ sent: 0, reason: "not found" });
      if (Date.now() - Date.parse(entry.createdAt) > 15 * 60 * 1000) return json({ sent: 0, reason: "too old" });
      const done: string[] = (await getJson("sms-push-sent")) ?? [];
      if (done.includes(entry.id)) return json({ sent: 0, reason: "already sent" });
      await setJson("sms-push-sent", [...done, entry.id].slice(-300));

      const kids = students.filter((s: any) => entry.studentId ? s.id === entry.studentId : s.class === entry.classKey);
      const byPhone = new Map<string, string[]>();
      for (const k of kids) {
        const ph = normalizePhone(k.parentPhone);
        if (!ph) continue;
        byPhone.set(ph, [...(byPhone.get(ph) ?? []), String(k.name).split(" ")[0]]);
      }
      let sent = 0;
      const text = String(entry.text || "").slice(0, 110);
      for (const [ph, names] of byPhone) {
        sent += await pushTo(allSubs, ph, {
          title: "New diary: " + names.join(", "),
          body: text || "A new photo was posted by the teacher.",
          url: "/parents/", tag: "diary-" + entry.id,
        });
      }
      return json({ sent });
    }

    if (body.type === "fee") {
      if (req.headers.get("x-cron-secret") !== Deno.env.get("CRON_SECRET")) return json({ error: "forbidden" }, 403);
      const fees = (await getJson("sms-fees")) ?? [];
      const owing = new Map<string, number>();
      for (const f of fees) {
        if (f.status === "free" || f.status === "paid") continue;
        const total = (Number(f.netFee) || 0) + (Number(f.papersFund) || 0) + (Number(f.annualFund) || 0) + (Number(f.lateFee) || 0);
        const bal = total - (Number(f.paidAmount) || 0);
        if (bal > 0) owing.set(f.studentId, (owing.get(f.studentId) ?? 0) + bal);
      }
      const byPhone = new Map<string, { names: string[]; total: number }>();
      for (const s of students) {
        const bal = owing.get(s.id);
        const ph = normalizePhone(s.parentPhone);
        if (!bal || !ph) continue;
        const cur = byPhone.get(ph) ?? { names: [], total: 0 };
        cur.names.push(String(s.name).split(" ")[0]);
        cur.total += bal;
        byPhone.set(ph, cur);
      }
      let sent = 0;
      for (const [ph, v] of byPhone) {
        sent += await pushTo(allSubs, ph, {
          title: "Fee reminder",
          body: "Fee pending for " + v.names.join(", ") + ": Rs " + Math.round(v.total).toLocaleString("en-IN") + ". Please pay at the school office. Thank you.",
          url: "/parents/", tag: "fee-reminder",
        });
      }
      return json({ sent });
    }
    return json({ error: "unknown type" }, 400);
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});
