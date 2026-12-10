-- Schritt 4 – Server-Weltkarte: VORSCHLAG für das Supabase-Schema (noch NICHT angewendet)
-- Die Karte entsteht deterministisch aus kingdoms.seed (genSector). Gespeichert werden nur Abweichungen:
-- besiegte/verbrauchte Ziele, Spielerstädte und laufende Märsche.

create table if not exists kingdoms (
  id          smallint primary key,
  name        text not null,
  seed        integer not null,
  size        smallint not null default 512,
  created_at  timestamptz not null default now()
);

-- Spielerstädte (eine pro Spieler und Königreich)
create table if not exists world_cities (
  kingdom_id  smallint references kingdoms(id),
  user_id     uuid references auth.users(id) on delete cascade,
  x smallint not null, y smallint not null,
  zone smallint not null,
  moved_at    timestamptz,
  primary key (kingdom_id, user_id),
  unique (kingdom_id, x, y)
);

-- Zustand einzelner Ziele, die vom generierten Ausgangszustand abweichen
-- id = 'rebel:x:y' | 'field:x:y' | 'city:x:y'
create table if not exists world_state (
  kingdom_id  smallint references kingdoms(id),
  id          text not null,
  state       text not null check (state in ('defeated','depleted','occupied')),
  data        jsonb not null default '{}',     -- z. B. Restmenge eines Sammelpunkts, Besatzer
  respawn_at  timestamptz,                     -- danach gilt wieder der generierte Zustand
  primary key (kingdom_id, id)
);

-- Märsche: der Server ist maßgeblich für Ankunft, Kampf und Rückkehr
create table if not exists marches (
  id          bigint generated always as identity primary key,
  kingdom_id  smallint references kingdoms(id),
  user_id     uuid references auth.users(id) on delete cascade,
  kind        text not null check (kind in ('attack','city','scout','gather')),
  target_id   text not null,
  from_x smallint, from_y smallint, to_x smallint, to_y smallint,
  troops      jsonb not null,           -- {inf,tank,art,siege}
  tier        jsonb not null,
  officers    text[] not null default '{}',
  zeppelin    jsonb,                    -- {lv, mods}
  speed_mul   real not null,            -- beim Abmarsch berechnet (marchSpeedInfo)
  departs_at  timestamptz not null,
  arrives_at  timestamptz not null,
  returns_at  timestamptz,
  phase       text not null default 'go' check (phase in ('go','gather','back','done')),
  result      jsonb                     -- Kampfbericht / Beute
);
create index if not exists marches_due on marches (phase, arrives_at);

alter table world_cities enable row level security;
alter table world_state  enable row level security;
alter table marches      enable row level security;
-- Lesen: alle angemeldeten Spieler (Karte ist öffentlich). Schreiben: nur über Server-Funktionen (Edge Function / RPC).
create policy "Karte lesen"  on world_cities for select to authenticated using (true);
create policy "Zustand lesen" on world_state for select to authenticated using (true);
create policy "eigene Märsche lesen" on marches for select to authenticated using (auth.uid() = user_id);

-- =====================================================================
-- ANGEWENDET am 10.12.2026 als Migration „schritt4_weltkarte“ (Projekt fpewxnxrnbyiqhhfugsz). Abweichungen zum Vorschlag oben:
--  * kingdoms: Königreich 1, Seed 424242, 512 × 512
--  * world_state: zusätzlich x, y (Index für Ausschnitt-Abfragen), Zustand auch 'changed' (z. B. Restmenge, NPC-Stadt-Armee)
--  * marches: zusätzlich gather_end, claimed (Ergebnis wird genau einmal von der App übernommen), Phase 'gather'
--  * RPC sog_world_cities(p_kingdom): Spielerstädte mit Namen/Macht (für authenticated + service_role)
--  * Realtime: world_state und world_cities in der Publikation supabase_realtime
-- Schreiben passiert ausschließlich über die Edge Function „sog-world“ (Service-Rolle).
