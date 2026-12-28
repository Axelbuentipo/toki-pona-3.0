-- Pegar entero en Supabase > SQL Editor > Run (una sola vez, en un proyecto nuevo)
create table profiles(id uuid primary key references auth.users on delete cascade,
  username text unique not null check(username ~ '^[a-z0-9_]{3,30}$'),
  display_name text not null default 'jan sin' check(char_length(display_name) between 1 and 40),
  avatar text not null default '🌸' check(char_length(avatar)<=16),
  share_progress boolean not null default true, created_at timestamptz not null default now());
create table progress(user_id uuid primary key references profiles on delete cascade,
  points int not null default 0 check(points>=0), week_start date, week_points int not null default 0,
  streak int not null default 0, last_practice date, words_learned int not null default 0 check(words_learned between 0 and 120),
  level int not null default 1, lessons int not null default 0, games int not null default 0, updated_at timestamptz default now());
create table progress_private(user_id uuid primary key references profiles on delete cascade,
  data jsonb not null default '{}' check(pg_column_size(data)<200000), updated_at timestamptz default now());
create table achievements(id text primary key, icon text not null);
insert into achievements values('Primera palabra','🌸'),('10 palabras','💗'),('Primera lección','🎀'),('7 días de racha','⭐'),('Primer juego','🍓'),('Primera charla','💌'),('100 palabras','🌷');
create table user_achievements(user_id uuid references profiles on delete cascade, achievement_id text references achievements,
  unlocked_at timestamptz default now(), primary key(user_id,achievement_id));
create table friendships(id bigint generated always as identity primary key,
  requester uuid not null references profiles on delete cascade, addressee uuid not null references profiles on delete cascade,
  status text not null default 'pending' check(status in('pending','accepted')), created_at timestamptz default now(), check(requester<>addressee));
create unique index friendships_pair on friendships(least(requester,addressee),greatest(requester,addressee));
create index friendships_addressee on friendships(addressee);
create table chat_messages(id bigint generated always as identity primary key, user_id uuid not null references profiles on delete cascade,
  room text not null default 'profe', role text not null check(role in('user','assistant')),
  content text not null check(char_length(content) between 1 and 1000), created_at timestamptz default now());
create index chat_user on chat_messages(user_id,created_at desc);
create table challenges(id bigint generated always as identity primary key, creator uuid not null references profiles on delete cascade,
  type text not null check(type in('traducir','elegir','ordenar','sitelen','escribir')), question text not null check(char_length(question)<=300),
  options jsonb, created_at timestamptz default now());
create table challenge_responses(challenge_id bigint references challenges on delete cascade, user_id uuid references profiles on delete cascade,
  answer text check(char_length(answer)<=300), correct boolean, answered_at timestamptz, primary key(challenge_id,user_id));
create index challenge_resp_user on challenge_responses(user_id);
create table wall_posts(id bigint generated always as identity primary key, user_id uuid not null references profiles on delete cascade,
  body text not null check(char_length(body) between 1 and 280), created_at timestamptz default now());
create index wall_user on wall_posts(user_id,created_at desc);

create function is_friend(other uuid) returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from friendships where status='accepted' and ((requester=auth.uid() and addressee=other) or (addressee=auth.uid() and requester=other))) $$;
create function can_see(other uuid) returns boolean language sql stable security definer set search_path=public as
$$ select other=auth.uid() or (is_friend(other) and (select share_progress from profiles where id=other)) $$;
create function my_challenge(c bigint) returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from challenges where id=c and creator=auth.uid()) or exists(select 1 from challenge_responses where challenge_id=c and user_id=auth.uid()) $$;

create function new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into profiles(id,username) values(new.id,'jan_'||substr(replace(new.id::text,'-',''),1,12));
  insert into progress(user_id) values(new.id); insert into progress_private(user_id) values(new.id); return new;
end $$;
create trigger on_new_user after insert on auth.users for each row execute function new_user();
create function touch() returns trigger language plpgsql as $$ begin new.updated_at=now(); return new; end $$;
create trigger t1 before update on progress for each row execute function touch();
create trigger t2 before update on progress_private for each row execute function touch();
-- límite de envíos: 20 por minuto
create function rate_limit() returns trigger language plpgsql security definer set search_path=public as $$
declare n int; begin
  execute format('select count(*) from %I where %I=$1 and created_at>now()-interval ''1 minute''',tg_table_name,tg_argv[0]) into n using auth.uid();
  if n>=20 then raise exception 'Demasiados envíos, esperá un minuto'; end if; return new; end $$;
create trigger r1 before insert on friendships for each row execute function rate_limit('requester');
create trigger r2 before insert on chat_messages for each row execute function rate_limit('user_id');
create trigger r3 before insert on wall_posts for each row execute function rate_limit('user_id');
create trigger r4 before insert on challenges for each row execute function rate_limit('creator');

do $$ declare t text; begin foreach t in array array['profiles','progress','progress_private','achievements','user_achievements','friendships','chat_messages','challenges','challenge_responses','wall_posts']
loop execute format('alter table %I enable row level security',t); execute format('revoke all on %I from anon',t); end loop; end $$;

create policy a on profiles for select to authenticated using(true);
create policy b on profiles for update to authenticated using(id=auth.uid()) with check(id=auth.uid());
create policy a on progress for select to authenticated using(can_see(user_id));
create policy b on progress for update to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy a on progress_private for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy a on achievements for select to authenticated using(true);
create policy a on user_achievements for select to authenticated using(can_see(user_id));
create policy b on user_achievements for insert to authenticated with check(user_id=auth.uid());
create policy a on friendships for select to authenticated using(auth.uid() in(requester,addressee));
create policy b on friendships for insert to authenticated with check(requester=auth.uid() and status='pending');
create policy c on friendships for update to authenticated using(addressee=auth.uid()) with check(addressee=auth.uid());
create policy d on friendships for delete to authenticated using(auth.uid() in(requester,addressee));
revoke update on friendships from authenticated; grant update(status) on friendships to authenticated;
create policy a on chat_messages for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy a on challenges for select to authenticated using(creator=auth.uid() or my_challenge(id));
create policy b on challenges for insert to authenticated with check(creator=auth.uid());
create policy a on challenge_responses for select to authenticated using(my_challenge(challenge_id));
create policy b on challenge_responses for insert to authenticated with check(my_challenge(challenge_id) and (user_id=auth.uid() or is_friend(user_id)) and answer is null and correct is null
  and exists(select 1 from challenges where id=challenge_id and creator=auth.uid()));
create policy c on challenge_responses for update to authenticated using(user_id=auth.uid() and answer is null) with check(user_id=auth.uid());
revoke update on challenge_responses from authenticated; grant update(answer,answered_at) on challenge_responses to authenticated;
create policy a on wall_posts for select to authenticated using(user_id=auth.uid() or is_friend(user_id));
create policy b on wall_posts for insert to authenticated with check(user_id=auth.uid());
create policy c on wall_posts for delete to authenticated using(user_id=auth.uid());
alter publication supabase_realtime add table wall_posts, chat_messages;
