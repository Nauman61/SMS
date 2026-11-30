import React, { useState, useEffect, useRef } from "react";
import { createClient } from "@supabase/supabase-js";

const URL_ = import.meta.env.VITE_SUPABASE_URL;
const KEY_ = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = URL_ && KEY_ ? createClient(URL_, KEY_) : null;
const SESSION_KEY = "hssp-session";
const LANG_KEY = "hssp-lang";

const T = {
  en: {
    school: "Habib Shining Star School", loginTitle: "Parent login",
    loginHelp: "Use the phone number you gave the school at admission and the password the school gave you.",
    phone: "Phone number", password: "Password", login: "Log in", logout: "Log out", loading: "Please wait…",
    wrong: "Wrong phone number or password. Please check with the school office.",
    locked: "Too many wrong attempts. Please try again after 10 minutes.",
    neterr: "Could not connect. Check your internet and try again.",
    nodb: "The app is not connected to the school database yet.",
    notfound: "No student is linked to this phone number. Please contact the school office.",
    cls: "Class", roll: "Roll no.", father: "Father", fee: "Fee status", paid: "Paid", pending: "Pending",
    due: "Amount due", months: "Unpaid months", history: "Fee history", diary: "Daily diary",
    nodiary: "No diary posts yet. Your child's teacher posts will appear here.",
    refresh: "Refresh", install: "Install app", iosHint: "To install on iPhone: tap Share, then Add to Home Screen.",
    by: "By", wholeClass: "Whole class", partial: "Partly paid", free: "Exempt", unpaid: "Unpaid",
    good: "Good work", improve: "Needs improvement", homework: "Homework", message: "Message from teacher",
    updated: "Updated", allPaid: "All fees are paid. Thank you!",
    bell: "Notifications", close: "Close", markRead: "Mark all as read", noNotif: "No new notifications.",
    newDiary: "New diary post", feeReminder: "Fee reminder", feePending: "Fee pending",
    enableNotif: "Turn on notifications", notifOn: "Notifications are on for this phone.",
    notifBlocked: "Notifications are blocked. Allow them in your phone or browser settings, then try again.",
    notifIos: "On iPhone, first add this app to your Home Screen, then open it from there to turn on notifications.",
    notifNo: "This phone or browser does not support notifications.", notifFail: "Could not turn on notifications. Please try again.",
    paidWord: "paid", dueWord: "due",
    changePw: "Change password", pwStep1: "Enter your current password to continue.", pwOld: "Current password", pwContinue: "Continue",
    pwNew: "New password (at least 6 characters)", pwNew2: "Type the new password again", pwSave: "Save new password", cancel: "Cancel",
    pwWrongOld: "The current password is wrong.", pwShort: "The new password must be at least 6 characters.",
    pwMismatch: "The two new passwords do not match.", pwSame: "The new password must be different from the old one.",
    pwDone: "Your password was changed. Use the new password next time you log in.",
  },
  ur: {
    school: "حبیب شائننگ سٹار اسکول", loginTitle: "والدین لاگ اِن",
    loginHelp: "داخلے کے وقت اسکول کو دیا گیا فون نمبر اور اسکول کی طرف سے ملا پاس ورڈ استعمال کریں۔",
    phone: "فون نمبر", password: "پاس ورڈ", login: "لاگ اِن", logout: "لاگ آؤٹ", loading: "براہِ کرم انتظار کریں…",
    wrong: "فون نمبر یا پاس ورڈ غلط ہے۔ براہِ کرم اسکول آفس سے رابطہ کریں۔",
    locked: "بہت زیادہ غلط کوششیں۔ 10 منٹ بعد دوبارہ کوشش کریں۔",
    neterr: "رابطہ نہیں ہو سکا۔ انٹرنیٹ چیک کر کے دوبارہ کوشش کریں۔",
    nodb: "ایپ ابھی اسکول کے ڈیٹا بیس سے منسلک نہیں ہے۔",
    notfound: "اس فون نمبر سے کوئی طالب علم منسلک نہیں۔ براہِ کرم اسکول آفس سے رابطہ کریں۔",
    cls: "جماعت", roll: "رول نمبر", father: "والد", fee: "فیس کی صورتحال", paid: "ادا شدہ", pending: "باقی",
    due: "واجب الادا رقم", months: "غیر ادا شدہ مہینے", history: "فیس کی تاریخ", diary: "روزانہ ڈائری",
    nodiary: "ابھی کوئی ڈائری نہیں۔ آپ کے بچے کے استاد کی پوسٹس یہاں نظر آئیں گی۔",
    refresh: "تازہ کریں", install: "ایپ انسٹال کریں", iosHint: "آئی فون پر انسٹال کرنے کے لیے: شیئر دبائیں، پھر ہوم اسکرین میں شامل کریں۔",
    by: "از", wholeClass: "پوری جماعت", partial: "جزوی ادا", free: "مستثنیٰ", unpaid: "غیر ادا شدہ",
    good: "شاباش", improve: "بہتری کی ضرورت", homework: "ہوم ورک", message: "استاد کا پیغام",
    updated: "آخری تازہ کاری", allPaid: "تمام فیس ادا ہو چکی ہے۔ شکریہ!",
    bell: "اطلاعات", close: "بند کریں", markRead: "سب پڑھا ہوا کریں", noNotif: "کوئی نئی اطلاع نہیں۔",
    newDiary: "نئی ڈائری", feeReminder: "فیس کی یاد دہانی", feePending: "فیس باقی ہے",
    enableNotif: "اطلاعات آن کریں", notifOn: "اس فون پر اطلاعات آن ہیں۔",
    notifBlocked: "اطلاعات بند ہیں۔ فون یا براؤزر کی سیٹنگ میں اجازت دے کر دوبارہ کوشش کریں۔",
    notifIos: "آئی فون پر پہلے ایپ کو ہوم اسکرین میں شامل کریں، پھر وہاں سے کھول کر اطلاعات آن کریں۔",
    notifNo: "یہ فون یا براؤزر اطلاعات کی سہولت نہیں دیتا۔", notifFail: "اطلاعات آن نہیں ہو سکیں۔ دوبارہ کوشش کریں۔",
    paidWord: "ادا", dueWord: "باقی",
    changePw: "پاس ورڈ تبدیل کریں", pwStep1: "جاری رکھنے کے لیے اپنا موجودہ پاس ورڈ لکھیں۔", pwOld: "موجودہ پاس ورڈ", pwContinue: "آگے بڑھیں",
    pwNew: "نیا پاس ورڈ (کم از کم 6 حروف)", pwNew2: "نیا پاس ورڈ دوبارہ لکھیں", pwSave: "نیا پاس ورڈ محفوظ کریں", cancel: "منسوخ",
    pwWrongOld: "موجودہ پاس ورڈ غلط ہے۔", pwShort: "نیا پاس ورڈ کم از کم 6 حروف کا ہونا چاہیے۔",
    pwMismatch: "دونوں نئے پاس ورڈ ایک جیسے نہیں ہیں۔", pwSame: "نیا پاس ورڈ پرانے سے مختلف ہونا چاہیے۔",
    pwDone: "آپ کا پاس ورڈ تبدیل ہو گیا ہے۔ اگلی بار نیا پاس ورڈ استعمال کریں۔",
  },
};

const VAPID_PUBLIC = "BKP4yaZhB30fsyPiHRQMMxahfwLH9PpxChogHdO4pu7gLdPsKg9Hncjz03jWv3iP4GucVUbPRm-tG_A4_VdfVUA";
const SEEN_KEY = "hssp-seen";
const b64ToBytes = (b64) => {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
};
const pushSupported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;

const rs = (n) => "Rs " + (Number(n) || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });
const read = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const write = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { /* ignore */ } };

const CSS = `
.hp{--navy:#1E2A44;--gold:#C9962B;--bg:#F6F1E4;--sf:#fff;--tx:#1d2438;--mu:#5f6a82;--bd:#e0d9c6;--ok:#1d7a46;--okb:#e1f3e8;--wr:#a15c00;--wrb:#fdf0d8;--bl:#1f5fa8;--blb:#e1ecf9;
 min-height:100vh;background:var(--bg);color:var(--tx);font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;padding-bottom:env(safe-area-inset-bottom,0)}
.hp.ur{font-family:"Noto Nastaliq Urdu",system-ui,sans-serif;line-height:2.1}
.hp *{box-sizing:border-box}
.hp-top{background:var(--navy);color:#fff;padding:calc(12px + env(safe-area-inset-top,0)) 16px 12px;border-bottom:3px solid var(--gold)}
.hp-in{max-width:560px;margin:0 auto;display:flex;justify-content:space-between;align-items:center;gap:10px}
.hp-in b{font-family:Georgia,serif;font-size:20px;display:block;line-height:1.3}
.hp-in small{opacity:.8;font-size:13px}
.hp-wrap{max-width:560px;margin:0 auto;padding:0 16px 40px}
.hp button,.hp input{font:inherit}
.hp-btn{background:var(--navy);color:#fff;border:0;border-radius:10px;padding:12px 18px;font-weight:600;cursor:pointer;min-height:46px}
.hp-btn.gold{background:var(--gold);color:#1d2438;width:100%}
.hp-btn.sm{padding:6px 12px;min-height:36px;font-size:14px;background:transparent;border:1px solid rgba(255,255,255,.45)}
.hp-btn.ghost{background:transparent;color:var(--navy);border:1px solid var(--bd)}
.hp-card{background:var(--sf);border:1px solid var(--bd);border-radius:14px;padding:16px;margin-top:14px}
.hp label{display:block;font-size:14px;color:var(--mu);margin:12px 0 4px}
.hp input{width:100%;border:1px solid var(--bd);border-radius:10px;padding:11px 12px;min-height:46px;background:#fff;color:var(--tx)}
.hp-err{color:#b3261e;font-size:14px;margin-top:10px}
.hp-mu{color:var(--mu);font-size:14px}
.hp-row{display:flex;gap:14px;align-items:center}
.hp-av{width:76px;height:76px;border-radius:50%;object-fit:cover;background:var(--navy);color:#fff;display:grid;place-items:center;font:700 26px Georgia,serif;border:3px solid var(--gold);flex:none}
.hp h2{font-family:Georgia,serif;margin:0;font-size:22px;line-height:1.3}
.hp-sec{font-family:Georgia,serif;font-size:20px;margin:24px 0 0}
.hp-split{display:flex;justify-content:space-between;align-items:center;gap:10px}
.pill{display:inline-block;border-radius:999px;padding:3px 12px;font-size:14px;font-weight:600}
.pill.paid{background:var(--okb);color:var(--ok)}.pill.pending{background:var(--wrb);color:var(--wr)}
.pill.good{background:var(--okb);color:var(--ok)}.pill.improve{background:var(--wrb);color:var(--wr)}
.pill.homework{background:var(--blb);color:var(--bl)}.pill.message{background:#ece7d6;color:var(--tx)}
.hp-fee{font:700 26px Georgia,serif}
.hp-chips{display:flex;gap:8px;margin-top:14px;flex-wrap:wrap}
.hp-chip{border:1px solid var(--bd);background:#fff;border-radius:999px;padding:8px 16px;cursor:pointer;min-height:42px;color:var(--tx)}
.hp-chip.on{background:var(--navy);color:#fff;border-color:var(--navy)}
.hp-post img{width:100%;border-radius:10px;margin:10px 0 2px;display:block}
.hp-post p{margin:8px 0;white-space:pre-wrap}
.hp-li{display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-top:1px solid var(--bd);font-size:15px}
.hp :focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.hp-bell{position:relative;background:transparent;border:1px solid rgba(255,255,255,.45);color:#fff;border-radius:8px;width:42px;min-height:36px;cursor:pointer;display:grid;place-items:center}
.hp-badge{position:absolute;top:-6px;inset-inline-end:-6px;background:#c0392b;color:#fff;border-radius:999px;font:700 12px system-ui,sans-serif;min-width:20px;height:20px;display:grid;place-items:center;padding:0 5px;line-height:1}
.hp-n{padding:10px 0;border-top:1px solid var(--bd)}
.hp-lang{background:transparent;border:1px solid rgba(255,255,255,.45);color:#fff;border-radius:8px;padding:4px 10px;min-height:36px;cursor:pointer}
`;

export default function ParentApp() {
  const [lang, setLang] = useState(read(LANG_KEY) === "ur" ? "ur" : "en");
  const t = (k) => T[lang][k] || T.en[k] || k;
  const [students, setStudents] = useState(null);
  const [sel, setSel] = useState(null);
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [stamp, setStamp] = useState(null);
  const [installEvt, setInstallEvt] = useState(null);
  const credsRef = useRef(null);
  const [showBell, setShowBell] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);
  const [pwStep, setPwStep] = useState(1);
  const [pwOld, setPwOld] = useState("");
  const [pwNew, setPwNew] = useState("");
  const [pwNew2, setPwNew2] = useState("");
  const [pwErr, setPwErr] = useState("");
  const [pwBusy, setPwBusy] = useState(false);
  const [pwOk, setPwOk] = useState(false);
  function closePw() { setPwOpen(false); setPwStep(1); setPwOld(""); setPwNew(""); setPwNew2(""); setPwErr(""); }
  async function pwVerify(e) {
    e.preventDefault(); setPwErr(""); setPwBusy(true);
    try {
      const c = credsRef.current;
      const { data, error } = await supabase.rpc("parent_login", { p_phone: c.ph, p_password: pwOld });
      if (error) throw error;
      if (data && data.error) setPwErr(data.error === "locked" ? "locked" : "pwWrongOld"); else setPwStep(2);
    } catch (x) { setPwErr("neterr"); }
    setPwBusy(false);
  }
  async function pwSave(e) {
    e.preventDefault(); setPwErr("");
    if (pwNew.length < 6) { setPwErr("pwShort"); return; }
    if (pwNew !== pwNew2) { setPwErr("pwMismatch"); return; }
    if (pwNew === pwOld) { setPwErr("pwSame"); return; }
    setPwBusy(true);
    try {
      const c = credsRef.current;
      const { data, error } = await supabase.rpc("change_parent_password", { p_phone: c.ph, p_old: pwOld, p_new: pwNew });
      if (error) throw error;
      if (data === "ok") {
        credsRef.current = { ph: c.ph, pw: pwNew };
        write(SESSION_KEY, JSON.stringify({ ph: c.ph, pw: pwNew }));
        closePw(); setPwOk(true); setTimeout(() => setPwOk(false), 6000);
      } else setPwErr(data === "locked" ? "locked" : data === "same" ? "pwSame" : data === "short" ? "pwShort" : "pwWrongOld");
    } catch (x) { setPwErr("neterr"); }
    setPwBusy(false);
  }
  const [seen, setSeen] = useState(() => { try { return new Set(JSON.parse(read(SEEN_KEY) || "[]")); } catch (e) { return new Set(); } });
  const [notifMsg, setNotifMsg] = useState("");
  const [perm, setPerm] = useState(() => (pushSupported() ? Notification.permission : "unsupported"));

  function markSeen(ids) {
    const next = new Set([...seen, ...ids]);
    const arr = [...next].slice(-500);
    write(SEEN_KEY, JSON.stringify(arr)); setSeen(new Set(arr));
  }
  async function registerPush(ph, pw) {
    try {
      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(VAPID_PUBLIC) });
      const { data, error } = await supabase.rpc("save_push_subscription", { p_phone: ph, p_password: pw, p_sub: sub.toJSON() });
      return !error && data === true;
    } catch (e) { console.error(e); return false; }
  }
  async function enableNotifications() {
    setNotifMsg("");
    if (!pushSupported()) { setNotifMsg(isIosDevice && !isStandalone() ? "notifIos" : "notifNo"); return; }
    const res = await Notification.requestPermission();
    setPerm(res);
    if (res !== "granted") { setNotifMsg("notifBlocked"); return; }
    const c = credsRef.current;
    const ok = c ? await registerPush(c.ph, c.pw) : false;
    setNotifMsg(ok ? "notifOn" : "notifFail");
  }

  async function signIn(ph, pw, auto) {
    if (!supabase) { setErr("nodb"); return; }
    setBusy(true); if (!auto) setErr("");
    try {
      const { data, error } = await supabase.rpc("parent_login", { p_phone: ph, p_password: pw });
      if (error) throw error;
      if (data && data.error) {
        setErr(data.error === "locked" ? "locked" : "wrong");
        if (auto) { write(SESSION_KEY, null); credsRef.current = null; setStudents(null); }
      } else {
        const list = (data && data.students) || [];
        credsRef.current = { ph, pw };
        write(SESSION_KEY, JSON.stringify({ ph, pw }));
        setStudents(list); setStamp(new Date()); setErr(list.length ? "" : "notfound");
        const ids = list.flatMap((x) => (x.diary || []).map((d) => d.id));
        if (read(SEEN_KEY) === null) { write(SEEN_KEY, JSON.stringify(ids)); setSeen(new Set(ids)); }
        if (pushSupported() && Notification.permission === "granted") registerPush(ph, pw);
        setSel((cur) => (list.find((s) => s.id === cur) ? cur : list[0] ? list[0].id : null));
      }
    } catch (e) {
      console.error(e);
      if (!auto || !students) setErr("neterr");
    }
    setBusy(false);
  }
  async function logout() {
    try {
      const c = credsRef.current;
      if (pushSupported() && c) {
        const reg = await navigator.serviceWorker.ready; const sub = await reg.pushManager.getSubscription();
        if (sub) { await supabase.rpc("delete_push_subscription", { p_phone: c.ph, p_password: c.pw, p_endpoint: sub.endpoint }); await sub.unsubscribe(); }
      }
    } catch (e) { /* ignore */ }
    setShowBell(false); write(SESSION_KEY, null); credsRef.current = null; setStudents(null); setPassword(""); setErr(""); }
  function refresh() { if (credsRef.current) signIn(credsRef.current.ph, credsRef.current.pw, true); }

  useEffect(() => {
    try { const s = JSON.parse(read(SESSION_KEY) || "null"); if (s && s.ph && s.pw) signIn(s.ph, s.pw, true); } catch (e) { /* ignore */ }
    const onPrompt = (e) => { e.preventDefault(); setInstallEvt(e); };
    const onVisible = () => { if (document.visibilityState === "visible") refresh(); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    document.addEventListener("visibilitychange", onVisible);
    return () => { window.removeEventListener("beforeinstallprompt", onPrompt); document.removeEventListener("visibilitychange", onVisible); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { write(LANG_KEY, lang); document.documentElement.lang = lang; }, [lang]);

  const isIosDevice = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const isIos = isIosDevice && !window.navigator.standalone;
  const allDiary = []; const seenIds = new Set();
  (students || []).forEach((st) => (st.diary || []).forEach((d) => { if (!seenIds.has(d.id)) { seenIds.add(d.id); allDiary.push({ ...d, kid: (st.name || "").split(" ")[0] }); } }));
  const unread = allDiary.filter((d) => !seen.has(d.id));
  const allOwing = (students || []).map((st) => ({ name: (st.name || "").split(" ")[0], bal: (st.fees || []).reduce((a, f) => a + (f.status === "free" ? 0 : Math.max(0, Number(f.total) - Number(f.paid))), 0) })).filter((x) => x.bal > 0);
  const bellCount = unread.length + (allOwing.length ? 1 : 0);
  const cur = students && students.find((s) => s.id === sel);
  const errText = err ? t(err) : "";

  const top = (
    <div className="hp-top"><div className="hp-in">
      <div><b>HSS Parents</b><small>{t("school")}</small></div>
      <div style={{ display: "flex", gap: 8 }}>
        <button className="hp-lang" onClick={() => setLang(lang === "en" ? "ur" : "en")}>{lang === "en" ? "اردو" : "English"}</button>
        {students && <button className="hp-bell" aria-label={t("bell")} onClick={() => { if (showBell) markSeen(unread.map((d) => d.id)); setShowBell(!showBell); }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>
          {bellCount > 0 && <span className="hp-badge">{bellCount}</span>}
        </button>}
        {students && <button className="hp-btn sm" onClick={logout}>{t("logout")}</button>}
      </div>
    </div></div>
  );

  let body;
  if (!students) {
    body = (
      <form className="hp-card" style={{ marginTop: 28 }} onSubmit={(e) => { e.preventDefault(); signIn(phone, password, false); }}>
        <h2>{t("loginTitle")}</h2>
        <p className="hp-mu">{t("loginHelp")}</p>
        <label htmlFor="ph">{t("phone")}</label>
        <input id="ph" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" placeholder="0300 1234567" value={phone} onChange={(e) => setPhone(e.target.value)} required />
        <label htmlFor="pw">{t("password")}</label>
        <input id="pw" type="password" autoComplete="current-password" dir="ltr" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {errText && <div className="hp-err" role="alert">{errText}</div>}
        <div style={{ marginTop: 16 }}><button className="hp-btn gold" disabled={busy}>{busy ? t("loading") : t("login")}</button></div>
        {installEvt && <div style={{ marginTop: 12 }}><button type="button" className="hp-btn ghost" style={{ width: "100%" }} onClick={() => { installEvt.prompt(); setInstallEvt(null); }}>{t("install")}</button></div>}
        {isIos && !installEvt && <p className="hp-mu" style={{ marginTop: 14 }}>{t("iosHint")}</p>}
      </form>
    );
  } else if (!cur) {
    body = <div className="hp-card">{errText || t("notfound")}</div>;
  } else {
    const fees = cur.fees || [];
    const owing = fees.filter((f) => f.status !== "free" && Number(f.total) - Number(f.paid) > 0);
    const balance = owing.reduce((a, f) => a + (Number(f.total) - Number(f.paid)), 0);
    const diary = cur.diary || [];
    const statusLabel = (f) => (f.status === "free" ? t("free") : f.status === "paid" ? t("paid") : f.status === "partial" ? t("partial") : t("unpaid"));
    const feeLine = (f) => {
      const total = Number(f.total) || 0, paid = Number(f.paid) || 0;
      if (f.status === "free") return t("free");
      if (f.status === "paid") return t("paid") + " · " + rs(total);
      if (f.status === "partial") return t("partial") + " · " + rs(paid) + " " + t("paidWord") + ", " + rs(Math.max(0, total - paid)) + " " + t("dueWord");
      return t("unpaid") + " · " + rs(total);
    };
    body = (
      <>
        {pwOk && <div className="hp-card" role="status" style={{ background: "var(--okb)", color: "var(--ok)" }}>{t("pwDone")}</div>}
        {pwOpen && (
          <div className="hp-card">
            <h2 style={{ fontSize: 19 }}>{t("changePw")}</h2>
            {pwStep === 1 ? (
              <form onSubmit={pwVerify}>
                <p className="hp-mu">{t("pwStep1")}</p>
                <label htmlFor="po">{t("pwOld")}</label>
                <input id="po" type="password" dir="ltr" autoComplete="current-password" value={pwOld} onChange={(e) => setPwOld(e.target.value)} required />
                {pwErr && <div className="hp-err" role="alert">{t(pwErr)}</div>}
                <div className="hp-split" style={{ marginTop: 14 }}>
                  <button type="button" className="hp-btn ghost" onClick={closePw}>{t("cancel")}</button>
                  <button className="hp-btn" disabled={pwBusy}>{pwBusy ? t("loading") : t("pwContinue")}</button>
                </div>
              </form>
            ) : (
              <form onSubmit={pwSave}>
                <label htmlFor="pn">{t("pwNew")}</label>
                <input id="pn" type="password" dir="ltr" autoComplete="new-password" value={pwNew} onChange={(e) => setPwNew(e.target.value)} required />
                <label htmlFor="pn2">{t("pwNew2")}</label>
                <input id="pn2" type="password" dir="ltr" autoComplete="new-password" value={pwNew2} onChange={(e) => setPwNew2(e.target.value)} required />
                {pwErr && <div className="hp-err" role="alert">{t(pwErr)}</div>}
                <div className="hp-split" style={{ marginTop: 14 }}>
                  <button type="button" className="hp-btn ghost" onClick={closePw}>{t("cancel")}</button>
                  <button className="hp-btn" disabled={pwBusy}>{pwBusy ? t("loading") : t("pwSave")}</button>
                </div>
              </form>
            )}
          </div>
        )}
        {showBell && (
          <div className="hp-card">
            <div className="hp-split"><h2 style={{ fontSize: 19 }}>{t("bell")}</h2>
              <button className="hp-btn ghost" style={{ minHeight: 38, padding: "4px 12px" }} onClick={() => { markSeen(unread.map((d) => d.id)); setShowBell(false); }}>{t("close")}</button></div>
            {perm !== "granted" && <div style={{ marginTop: 10 }}>
              <button className="hp-btn gold" onClick={enableNotifications}>{t("enableNotif")}</button>
              {perm === "denied" && <div className="hp-err">{t("notifBlocked")}</div>}
              {perm !== "denied" && isIos && <div className="hp-mu" style={{ marginTop: 8 }}>{t("notifIos")}</div>}
            </div>}
            {perm === "granted" && <div className="hp-mu" style={{ marginTop: 6 }}>{t("notifOn")}</div>}
            {notifMsg && perm !== "denied" && <div className={notifMsg === "notifOn" ? "hp-mu" : "hp-err"} role="status">{t(notifMsg)}</div>}
            <div style={{ marginTop: 10 }}>
              {allOwing.map((o) => <div key={o.name} className="hp-n"><b>{t("feeReminder")}</b><div className="hp-mu">{t("feePending")}: {o.name}, {rs(o.bal)}</div></div>)}
              {unread.map((d) => <div key={d.id} className="hp-n"><b>{t("newDiary")}: {d.kid}</b><div className="hp-mu" dir="ltr">{d.date}</div>{d.text && <div>{String(d.text).slice(0, 120)}</div>}</div>)}
              {!allOwing.length && !unread.length && <div className="hp-mu">{t("noNotif")}</div>}
              {unread.length > 0 && <button className="hp-btn ghost" style={{ marginTop: 10 }} onClick={() => markSeen(unread.map((d) => d.id))}>{t("markRead")}</button>}
            </div>
          </div>
        )}
        {students.length > 1 && <div className="hp-chips">{students.map((s) => <button key={s.id} className={"hp-chip" + (s.id === sel ? " on" : "")} onClick={() => setSel(s.id)}>{(s.name || "").split(" ")[0]}</button>)}</div>}
        <div className="hp-card"><div className="hp-row">
          {cur.photo ? <img className="hp-av" src={cur.photo} alt={cur.name} /> : <div className="hp-av">{(cur.name || "?").split(" ").map((w) => w[0]).slice(0, 2).join("")}</div>}
          <div>
            <h2>{cur.name}</h2>
            <div className="hp-mu">{t("cls")} {cur.class}{cur.section ? " - " + cur.section : ""}</div>
            <div className="hp-mu">{t("roll")} {cur.rollNo}</div>
            {cur.fatherName && <div className="hp-mu">{t("father")}: {cur.fatherName}</div>}
          </div>
        </div></div>

        <div className="hp-card">
          <div className="hp-split">
            <div>
              <div className="hp-mu">{t("fee")}</div>
              <div className="hp-fee">{balance > 0 ? rs(balance) : t("paid")}</div>
              <div className="hp-mu">{balance > 0 ? t("due") : t("allPaid")}</div>
            </div>
            <span className={"pill " + (balance > 0 ? "pending" : "paid")}>{balance > 0 ? t("pending") : t("paid")}</span>
          </div>
          {owing.length > 0 && <div style={{ marginTop: 12 }}><div className="hp-mu">{t("months")}</div>
            {owing.map((f, i) => <div key={i} className="hp-li"><span>{f.month} {f.year}</span><b dir="ltr">{rs(Number(f.total) - Number(f.paid))}</b></div>)}</div>}
          {fees.length > 0 && <details style={{ marginTop: 12 }}><summary className="hp-mu" style={{ cursor: "pointer" }}>{t("history")}</summary>
            {fees.slice(0, 12).map((f, i) => <div key={i} className="hp-li"><span>{f.month} {f.year}</span><span>{feeLine(f)}</span></div>)}
          </details>}
        </div>

        <h2 className="hp-sec">{t("diary")}</h2>
        {diary.length === 0 && <div className="hp-card hp-mu">{t("nodiary")}</div>}
        {diary.map((d) => (
          <div key={d.id} className="hp-card hp-post">
            <div className="hp-split"><b dir="ltr">{d.date}</b><span className={"pill " + (d.remark || "message")}>{t(d.remark) || ""}</span></div>
            {d.photoUrl && <img src={d.photoUrl} alt="" loading="lazy" />}
            {d.text && <p>{d.text}</p>}
            <div className="hp-mu">{t("by")} {d.byName}{d.studentName ? "" : " · " + t("wholeClass")}</div>
          </div>
        ))}
        <div className="hp-split" style={{ marginTop: 20 }}>
          <span className="hp-mu">{stamp ? t("updated") + " " + stamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""}</span>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button className="hp-btn ghost" onClick={() => { setPwOpen(true); window.scrollTo({ top: 0, behavior: "smooth" }); }}>{t("changePw")}</button>
            <button className="hp-btn ghost" disabled={busy} onClick={refresh}>{busy ? t("loading") : t("refresh")}</button>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className={"hp" + (lang === "ur" ? " ur" : "")} dir={lang === "ur" ? "rtl" : "ltr"}>
      <style>{CSS}</style>
      {top}
      <div className="hp-wrap">{body}</div>
    </div>
  );
}
