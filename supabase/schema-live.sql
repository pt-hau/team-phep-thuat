-- ============================================================
-- Tem Phép Thuật (bản solo) — schema cho ĐẤU TRỰC TIẾP (realtime):
-- phòng chờ + ghép trận + ghi kết quả trận trực tiếp.
-- Chạy SAU supabase/schema.sql, 1 lần trong Supabase Dashboard
-- (SQL Editor -> New query -> dán -> Run).
-- Kênh trận đấu dùng Supabase Realtime Broadcast/Presence nên không cần
-- thêm bảng nào cho nước đi; chỉ cần 2 bảng dưới cho ghép trận + kết quả.
-- ============================================================

-- 1. Hàng chờ ghép trận: 1 dòng / 1 người đang tìm trận.
create table if not exists public.live_queue (
  user_id uuid primary key references auth.users (id) on delete cascade,
  -- Ảnh chụp đội Công + cường hóa + tiến hóa + thủ lĩnh + tem tự tạo + tên.
  snapshot jsonb not null,
  created_at timestamptz not null default now()
);

-- 2. Trận trực tiếp đã ghép (chỉ tạo qua hàm find_live_match).
create table if not exists public.live_matches (
  id uuid primary key default gen_random_uuid(),
  player1_id uuid not null references auth.users (id) on delete cascade,
  player2_id uuid not null references auth.users (id) on delete cascade,
  player1_snapshot jsonb not null,
  player2_snapshot jsonb not null,
  status text not null default 'playing' check (status in ('playing', 'finished')),
  winner_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  finished_at timestamptz
);

-- Lịch sử trận: thêm loại trận (async = đấu trường online, live = trực tiếp).
alter table public.arena_battles
  add column if not exists kind text not null default 'async';

-- 3. Row Level Security: không cho đọc/ghi trực tiếp 2 bảng trên;
-- mọi thao tác đi qua hàm SECURITY DEFINER dưới đây.
alter table public.live_queue enable row level security;
alter table public.live_matches enable row level security;

-- 4. Tìm trận: ghép mình với người chờ lâu nhất (khóa hàng để 2 người cùng
-- gọi không ghép trùng). Đã có trận đang đấu thì trả về trận đó. Trả về
-- null khi chưa có ai chờ (mình được đưa vào hàng chờ).
create or replace function public.find_live_match(p_snapshot jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := auth.uid();
  v_other record;
  v_match public.live_matches;
begin
  if v_me is null then
    raise exception 'not authenticated';
  end if;
  -- Dọn hàng chờ cũ (quá 60 giây không ghép được coi như đã rời).
  delete from public.live_queue where created_at < now() - interval '60 seconds';
  -- Đã có trận đang đấu thì trả về trận đó (trường hợp gọi lại / mở 2 tab).
  select * into v_match
    from public.live_matches
    where status = 'playing' and (player1_id = v_me or player2_id = v_me)
    order by created_at desc limit 1;
  if found then
    return row_to_json(v_match);
  end if;
  -- Ghép với người chờ lâu nhất, khóa hàng chờ đó để không bị ghép trùng.
  select * into v_other
    from public.live_queue
    where user_id <> v_me
    order by created_at asc limit 1
    for update skip locked;
  if found then
    delete from public.live_queue where user_id = v_other.user_id;
    delete from public.live_queue where user_id = v_me;
    insert into public.live_matches (player1_id, player2_id, player1_snapshot, player2_snapshot, status)
    values (v_other.user_id, v_me, v_other.snapshot, p_snapshot, 'playing')
    returning * into v_match;
    return row_to_json(v_match);
  end if;
  -- Chưa có ai chờ: vào hàng chờ, đợi người khác ghép.
  insert into public.live_queue (user_id, snapshot)
  values (v_me, p_snapshot)
  on conflict (user_id) do update set snapshot = excluded.snapshot, created_at = now();
  return null;
end;
$$;

-- 5. Rời hàng chờ (bấm Hủy tìm trận / đóng tab tìm trận).
create or replace function public.leave_live_queue()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;
  delete from public.live_queue where user_id = auth.uid();
end;
$$;

-- 6. Ghi kết quả trận trực tiếp: chỉ lần ghi đầu tiên có hiệu lực
-- (cả 2 máy đều gọi khi trận kết thúc, lần sau trả về danh vọng hiện tại).
-- Thắng +10 danh vọng, thua +2 an ủi. Trả về danh vọng mới của người gọi.
create or replace function public.record_live_result(p_match_id uuid, p_winner_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := auth.uid();
  v_m public.live_matches;
  v_honour integer;
  v_loser uuid;
begin
  if v_me is null then
    raise exception 'not authenticated';
  end if;
  select * into v_m from public.live_matches where id = p_match_id for update;
  if not found then
    raise exception 'match not found';
  end if;
  if v_me <> v_m.player1_id and v_me <> v_m.player2_id then
    raise exception 'not a player of this match';
  end if;
  if p_winner_id <> v_m.player1_id and p_winner_id <> v_m.player2_id then
    raise exception 'bad winner';
  end if;
  select honour into v_honour from public.profiles where id = v_me;
  if v_m.status = 'finished' then
    return v_honour;
  end if;
  v_loser := case when p_winner_id = v_m.player1_id then v_m.player2_id else v_m.player1_id end;
  update public.live_matches
    set status = 'finished', winner_id = p_winner_id, finished_at = now()
    where id = p_match_id;
  update public.profiles
    set honour = honour + 10, arena_wins = arena_wins + 1, updated_at = now()
    where id = p_winner_id;
  update public.profiles
    set honour = honour + 2, arena_losses = arena_losses + 1, updated_at = now()
    where id = v_loser;
  insert into public.arena_battles (attacker_id, defender_id, winner_id, attacker_name, defender_name, kind)
  values (
    v_m.player1_id,
    v_m.player2_id,
    p_winner_id,
    (select display_name from public.profiles where id = v_m.player1_id),
    (select display_name from public.profiles where id = v_m.player2_id),
    'live'
  );
  select honour into v_honour from public.profiles where id = v_me;
  return v_honour;
end;
$$;

grant execute on function public.find_live_match(jsonb) to authenticated;
grant execute on function public.leave_live_queue() to authenticated;
grant execute on function public.record_live_result(uuid, uuid) to authenticated;
