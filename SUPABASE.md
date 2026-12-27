# Base de datos compartida Cedano Music (PWA + iPhone)

1. Crear cuenta gratis en supabase.com y un proyecto nuevo.
2. En SQL Editor ejecutar:

```sql
create table if not exists public.cedano_state (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.cedano_state enable row level security;
create policy "lectura" on public.cedano_state for select using (true);
create policy "escritura" on public.cedano_state for insert with check (true);
create policy "actualizar" on public.cedano_state for update using (true);
```

3. En Project Settings > API copiar Project URL y anon public key.
4. Pegarlas en la app: Ajustes > Base de datos compartida.
