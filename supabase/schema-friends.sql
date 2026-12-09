-- ============================================================
-- Tem Phép Thuật (bản solo) — schema cho BẠN BÈ + MỜI ĐẤU TRỰC TIẾP.
-- Chạy SAU supabase/schema.sql và supabase/schema-live.sql,
-- 1 lần trong Supabase Dashboard (SQL Editor -> New query -> dán -> Run).
-- Bạn bè: gửi/nhận lời kết bạn, danh sách bạn. Mời đấu: tạo trận trực
-- tiếp với đúng 1 người bạn (dùng lại bảng live_matches của schema-live),
-- gửi lời mời qua Realtime Broadcast (không cần thêm bảng).
-- Lưu ý: cột player2_snapshot của live_matches được đổi thành nullable
-- để trận mời đấu có thể tồn tại ở trạng thái "đang chờ đối thủ chấp nhận"
-- (player2_snapshot null = chưa chấp nhận).
-- ============================================================

-- 1. Quan hệ bạn bè: 1 dòng / 1 cặp (chiều gửi lời).
create table if not exists public.friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references auth.users (id) on delete cascade,
  addressee_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint friendships_no_self check (requester_id <> addressee_id),
  constraint friendships_pair_unique unique (requester_id, addressee_id)
);
create index if not exists friendships_requester_idx on public.friendships (requester_id);
create index if not exists friendships_addressee_idx on public.friendships (addressee_id);

-- 2. Trận mời đấu: player2_snapshot null được (đang chờ chấp nhận).
alter table public.live_matches alter column player2_snapshot drop not null;

-- 3. Row Level Security cho friendships: mỗi người chỉ thấy quan hệ của mình;
-- gửi lời (insert) với tư cách người gửi; chấp nhận/từ chối (update) với tư
-- cách người nhận; hủy lời đã gửi (delete) với tư cách người gửi.
-- Xóa bạn và tạo trận mời đấu đi qua hàm SECURITY DEFINER dưới đây.
alter table public.friendships enable row level security;
drop policy if exists friendships_select_own on public.friendships;
create policy friendships_select_own on public.friendships for select
  using (requester_id = auth.uid() or addressee_id = auth.uid());
drop policy if exists friendships_insert_own on public.friendships;
create policy friendships_insert_own on public.friendships for insert
  with check (requester_id = auth.uid());
drop policy if exists friendships_update_received on public.friendships;
create policy friendships_update_received on public.friendships for update
  using (addressee_id = auth.uid());
drop policy if exists friendships_delete_sent on public.friendships;
create policy friendships_delete_sent on public.friendships for delete
  using (requester_id = auth.uid());

-- 4. Gửi lời kết bạn. Trả về 'sent' | 'accepted' | 'already_friends' |
-- 'already_pending'. Nếu đối phương đã gửi lời cho mình trước thì tự động
-- chấp nhận thành bạn. Lời từng bị từ chối thì gửi lại từ đầu.
create or replace function public.send_friend_request(p_addressee_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := auth.uid();
  v_row public.friendships;
begin
  if v_me is null then
    raise exception 'not authenticated';
  end if;
  if p_addressee_id = v_me then
    raise exception 'cannot befriend yourself';
  end if;
  if not exists (select 1 from public.profiles where id = p_addressee_id) then
    raise exception 'player not found';
  end if;
  -- Đã có quan hệ theo chiều mình -> đối phương.
  select * into v_row from public.friendships
    where requester_id = v_me and addressee_id = p_addressee_id;
  if found then
    if v_row.status = 'accepted' then return 'already_friends'; end if;
    if v_row.status = 'pending' then return 'already_pending'; end if;
    -- Từng bị từ chối: xóa dòng cũ, gửi lại từ đầu.
    delete from public.friendships where id = v_row.id;
  end if;
  -- Đối phương đã gửi lời cho mình trước: chấp nhận luôn.
  select * into v_row from public.friendships
    where requester_id = p_addressee_id and addressee_id = v_me;
  if found then
    if v_row.status = 'accepted' then return 'already_friends'; end if;
    if v_row.status = 'pending' then
      update public.friendships set status = 'accepted', updated_at = now() where id = v_row.id;
      return 'accepted';
    end if;
    delete from public.friendships where id = v_row.id;
  end if;
  insert into public.friendships (requester_id, addressee_id, status)
  values (v_me, p_addressee_id, 'pending');
  return 'sent';
end;
$$;

-- 5. Trả lời lời kết bạn (người nhận): chấp nhận hoặc từ chối.
create or replace function public.respond_friend_request(p_requester_id uuid, p_accept boolean)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := auth.uid();
begin
  if v_me is null then
    raise exception 'not authenticated';
  end if;
  update public.friendships
    set status = case when p_accept then 'accepted' else 'declined' end, updated_at = now()
    where requester_id = p_requester_id and addressee_id = v_me and status = 'pending';
  return found;
end;
$$;

-- 6. Xóa bạn (chỉ khi đã là bạn, theo cả 2 chiều).
create or replace function public.remove_friend(p_friend_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := auth.uid();
begin
  if v_me is null then
    raise exception 'not authenticated';
  end if;
  delete from public.friendships
    where status = 'accepted' and (
      (requester_id = v_me and addressee_id = p_friend_id) or
      (requester_id = p_friend_id and addressee_id = v_me)
    );
  return found;
end;
$$;

-- 7. Tạo trận mời đấu trực tiếp với 1 người bạn. Người mời là player1,
-- đối thủ là player2 với player2_snapshot null (đang chờ chấp nhận).
-- Đã có trận đang đấu thì báo lỗi; đã có lời mời đang chờ với đúng người
-- này thì trả về trận đó. Trả về dòng trận dạng json.
create or replace function public.create_direct_match(p_opponent_id uuid, p_snapshot jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := auth.uid();
  v_match public.live_matches;
begin
  if v_me is null then
    raise exception 'not authenticated';
  end if;
  if p_opponent_id = v_me then
    raise exception 'cannot invite yourself';
  end if;
  if not exists (
    select 1 from public.friendships
    where status = 'accepted' and (
      (requester_id = v_me and addressee_id = p_opponent_id) or
      (requester_id = p_opponent_id and addressee_id = v_me)
    )
  ) then
    raise exception 'not friends';
  end if;
  -- Đang có trận trực tiếp đang đấu thì không tạo trận mới.
  select * into v_match from public.live_matches
    where status = 'playing' and (player1_id = v_me or player2_id = v_me)
    order by created_at desc limit 1;
  if found then
    raise exception 'already in a live match';
  end if;
  -- Đã có lời mời đang chờ với đúng người này thì trả về trận đó.
  select * into v_match from public.live_matches
    where status = 'playing' and player1_id = v_me and player2_id = p_opponent_id
      and player2_snapshot is null
    order by created_at desc limit 1;
  if found then
    return row_to_json(v_match);
  end if;
  insert into public.live_matches (player1_id, player2_id, player1_snapshot, player2_snapshot, status)
  values (v_me, p_opponent_id, p_snapshot, null, 'playing')
  returning * into v_match;
  return row_to_json(v_match);
end;
$$;

-- 8. Chấp nhận lời mời đấu: đối thủ (player2) điền snapshot của mình vào
-- trận. Gọi lại cũng trả về đúng trận (không tạo trùng).
create or replace function public.accept_direct_match(p_match_id uuid, p_snapshot jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := auth.uid();
  v_match public.live_matches;
begin
  if v_me is null then
    raise exception 'not authenticated';
  end if;
  select * into v_match from public.live_matches where id = p_match_id for update;
  if not found then
    raise exception 'match not found';
  end if;
  if v_me <> v_match.player2_id then
    raise exception 'not the invited player';
  end if;
  if v_match.status <> 'playing' then
    raise exception 'match not playable';
  end if;
  if v_match.player2_snapshot is null then
    update public.live_matches set player2_snapshot = p_snapshot where id = p_match_id
    returning * into v_match;
  end if;
  return row_to_json(v_match);
end;
$$;

-- 9. Hủy lời mời đấu đang chờ (chỉ khi đối thủ chưa chấp nhận).
create or replace function public.cancel_direct_match(p_match_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := auth.uid();
begin
  if v_me is null then
    raise exception 'not authenticated';
  end if;
  delete from public.live_matches
    where id = p_match_id and status = 'playing' and player2_snapshot is null
      and (player1_id = v_me or player2_id = v_me);
  return found;
end;
$$;

-- 10. Đọc 1 trận mời đấu (người mời dùng sau khi nhận tin "đã chấp nhận").
create or replace function public.get_direct_match(p_match_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := auth.uid();
  v_match public.live_matches;
begin
  if v_me is null then
    raise exception 'not authenticated';
  end if;
  select * into v_match from public.live_matches where id = p_match_id;
  if not found then
    raise exception 'match not found';
  end if;
  if v_me <> v_match.player1_id and v_me <> v_match.player2_id then
    raise exception 'not a player of this match';
  end if;
  return row_to_json(v_match);
end;
$$;

grant execute on function public.send_friend_request(uuid) to authenticated;
grant execute on function public.respond_friend_request(uuid, boolean) to authenticated;
grant execute on function public.remove_friend(uuid) to authenticated;
grant execute on function public.create_direct_match(uuid, jsonb) to authenticated;
grant execute on function public.accept_direct_match(uuid, jsonb) to authenticated;
grant execute on function public.cancel_direct_match(uuid) to authenticated;
grant execute on function public.get_direct_match(uuid) to authenticated;
