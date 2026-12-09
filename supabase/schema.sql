-- ============================================================
-- Tem Phép Thuật (bản solo) — schema cho chế độ online:
-- tài khoản + lưu đám mây + PvP bất đồng bộ + bảng danh vọng.
-- Chạy toàn bộ file này 1 lần trong Supabase Dashboard
-- (SQL Editor -> New query -> dán -> Run).
-- ============================================================

-- 1. Hồ sơ người chơi: 1 dòng / 1 tài khoản (id = auth.users.id).
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Pháp sư',
  honour integer not null default 0,
  arena_wins integer not null default 0,
  arena_losses integer not null default 0,
  -- Ảnh chụp đội thủ để người khác thách đấu (đủ 5 tem mới bị thách đấu).
  defense_team jsonb not null default '[]'::jsonb,
  enhance jsonb not null default '{}'::jsonb,
  evolved jsonb not null default '{}'::jsonb,
  leader jsonb,
  custom_stamps jsonb not null default '[]'::jsonb,
  -- Toàn bộ GameState (bộ tem, xu, ngọc, quân trại...) để đồng bộ đám mây.
  save_data jsonb,
  updated_at timestamptz not null default now()
);

-- 2. Lịch sử trận PvP online (chỉ ghi qua hàm record_arena_result).
create table if not exists public.arena_battles (
  id bigint generated always as identity primary key,
  attacker_id uuid not null references public.profiles (id) on delete cascade,
  defender_id uuid not null references public.profiles (id) on delete cascade,
  winner_id uuid not null references public.profiles (id) on delete cascade,
  attacker_name text not null default 'Pháp sư',
  defender_name text not null default 'Pháp sư',
  created_at timestamptz not null default now()
);

-- 3. Row Level Security.
alter table public.profiles enable row level security;
alter table public.arena_battles enable row level security;

-- Ai đã đăng nhập cũng đọc được hồ sơ người khác (để xem đối thủ + bảng xếp hạng).
drop policy if exists "profiles_read" on public.profiles;
create policy "profiles_read" on public.profiles
  for select to authenticated using (true);

-- Mỗi người chỉ tạo/sửa dòng của chính mình.
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- Lịch sử trận: mỗi người chỉ đọc trận có mình tham gia.
drop policy if exists "battles_read" on public.arena_battles;
create policy "battles_read" on public.arena_battles
  for select to authenticated using (attacker_id = auth.uid() or defender_id = auth.uid());

-- 4. Tự tạo hồ sơ khi có tài khoản mới (tên lấy từ lúc đăng ký).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, honour)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1), 'Pháp sư'),
    0
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 5. Ghi kết quả PvP: máy chủ tự tính danh vọng, chống tự đánh và spam.
-- Thắng: người tấn công +10 danh vọng. Thua: người phòng thủ +10,
-- người tấn công +2 an ủi. Trả về danh vọng mới của người tấn công.
create or replace function public.record_arena_result(p_defender_id uuid, p_attacker_won boolean)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_attacker uuid := auth.uid();
  v_attacker_honour integer;
  v_recent integer;
begin
  if v_attacker is null then
    raise exception 'not authenticated';
  end if;
  if p_defender_id = v_attacker then
    raise exception 'cannot battle yourself';
  end if;
  if not exists (select 1 from public.profiles where id = p_defender_id) then
    raise exception 'defender not found';
  end if;
  select count(*) into v_recent
    from public.arena_battles
    where attacker_id = v_attacker
      and defender_id = p_defender_id
      and created_at > now() - interval '30 seconds';
  if v_recent > 0 then
    raise exception 'too fast: wait before challenging the same player again';
  end if;

  if p_attacker_won then
    update public.profiles
      set honour = honour + 10, arena_wins = arena_wins + 1, updated_at = now()
      where id = v_attacker;
    update public.profiles
      set arena_losses = arena_losses + 1, updated_at = now()
      where id = p_defender_id;
  else
    update public.profiles
      set honour = honour + 2, arena_losses = arena_losses + 1, updated_at = now()
      where id = v_attacker;
    update public.profiles
      set honour = honour + 10, arena_wins = arena_wins + 1, updated_at = now()
      where id = p_defender_id;
  end if;

  insert into public.arena_battles (attacker_id, defender_id, winner_id, attacker_name, defender_name)
  values (
    v_attacker,
    p_defender_id,
    case when p_attacker_won then v_attacker else p_defender_id end,
    (select display_name from public.profiles where id = v_attacker),
    (select display_name from public.profiles where id = p_defender_id)
  );

  select honour into v_attacker_honour from public.profiles where id = v_attacker;
  return v_attacker_honour;
end;
$$;

grant execute on function public.record_arena_result(uuid, boolean) to authenticated;
