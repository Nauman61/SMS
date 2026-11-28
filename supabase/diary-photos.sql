-- Run once in the Supabase SQL Editor to enable Daily Diary photos.
insert into storage.buckets (id, name, public)
values ('diary-photos', 'diary-photos', true)
on conflict (id) do nothing;

create policy "diary photos are publicly readable"
on storage.objects for select
using (bucket_id = 'diary-photos');

create policy "diary photos can be uploaded"
on storage.objects for insert
with check (bucket_id = 'diary-photos');
