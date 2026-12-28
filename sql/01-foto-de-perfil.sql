-- Ejecutar una vez en Supabase > SQL Editor. Se puede repetir sin problema.
-- Agrega la foto de perfil compartida (opcional). No toca datos ni columnas existentes.
alter table public.profiles add column if not exists photo text;
alter table public.profiles drop constraint if exists profiles_photo_formato;
alter table public.profiles add constraint profiles_photo_formato
  check (photo is null or (length(photo) <= 80000 and photo ~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+=*$'));
grant select (photo), update (photo) on public.profiles to authenticated;
