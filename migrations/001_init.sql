-- Floriánek: sbory dobrovolných hasičů. Uživatelé žijí v neon_auth, tady jen user_id jako text.
-- Oprávnění kontroluje server (app/actions.ts): interní data vidí jen členové sboru.

CREATE TABLE sbory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  code text NOT NULL UNIQUE,              -- kód pro připojení dalších členů
  founder_user_id text,                   -- kdo sbor založil (dostane ukázková data)
  demo_seeded boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Členové: záznam s účtem (user_id) i bez účtu. Uživatel patří nejvýš do jednoho sboru.
CREATE TABLE members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sbor_id uuid NOT NULL REFERENCES sbory(id),
  user_id text UNIQUE,
  name text NOT NULL,
  role text NOT NULL DEFAULT 'Člen',
  phone text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'aktivni' CHECK (status IN ('aktivni', 'neschopen')),
  card_number text NOT NULL,
  member_since integer NOT NULL DEFAULT extract(year FROM now()),
  interventions integer NOT NULL DEFAULT 0,
  fees_paid_year integer,
  bozp_until date,
  fitness_until date,
  medical_until date,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX members_sbor ON members(sbor_id);

CREATE TABLE equipment (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sbor_id uuid NOT NULL REFERENCES sbory(id),
  name text NOT NULL,
  type text NOT NULL DEFAULT '',
  plate text NOT NULL DEFAULT '',          -- SPZ nebo výrobce/model
  due_date date,                           -- termín STK / revize (prázdné = bez povinné revize)
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sbor_id uuid NOT NULL REFERENCES sbory(id),
  description text NOT NULL,
  amount integer NOT NULL,                 -- Kč, příjem kladně, výdaj záporně
  date date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sbor_id uuid NOT NULL REFERENCES sbory(id),
  kind text NOT NULL CHECK (kind IN ('hlaseni', 'valna', 'prispevky', 'zprava', 'pojisteni')),
  title text NOT NULL,
  due_date date NOT NULL,
  responsible text NOT NULL,
  description text NOT NULL,
  answers jsonb,
  done_at timestamptz,
  done_by text
);

CREATE TABLE posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sbor_id uuid NOT NULL REFERENCES sbory(id),
  kind text NOT NULL CHECK (kind IN ('aktualita', 'svolani', 'brigada', 'vysledky')),
  title text NOT NULL,
  text text NOT NULL,
  author text NOT NULL,                    -- „Velitel Jan Novák“
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE post_attendance (
  post_id uuid NOT NULL REFERENCES posts(id),
  member_id uuid NOT NULL REFERENCES members(id),
  PRIMARY KEY (post_id, member_id)
);

CREATE TABLE competitions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sbor_id uuid NOT NULL REFERENCES sbory(id),
  date date NOT NULL,
  name text NOT NULL,
  place text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'zvazujeme' CHECK (status IN ('prihlaseni', 'zvazujeme')),
  result text NOT NULL DEFAULT ''
);

CREATE TABLE chronicle (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sbor_id uuid NOT NULL REFERENCES sbory(id),
  year integer NOT NULL,
  text text NOT NULL,
  UNIQUE (sbor_id, year)
);

-- Fotky v Neon Object Storage (bucket fotky); v DB jen klíč objektu.
CREATE TABLE photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sbor_id uuid NOT NULL REFERENCES sbory(id),
  equipment_id uuid REFERENCES equipment(id),
  chronicle_id uuid REFERENCES chronicle(id),
  storage_key text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Externí moduly: sdílené mezi všemi sbory.
CREATE TABLE invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sbor_id uuid NOT NULL REFERENCES sbory(id),
  title text NOT NULL,
  kind text NOT NULL,
  date date NOT NULL,
  time text NOT NULL DEFAULT '',
  place text NOT NULL,
  target_sbor_id uuid REFERENCES sbory(id), -- NULL = všem sborům v systému
  description text NOT NULL DEFAULT '',
  contact text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE invitation_responses (
  invitation_id uuid NOT NULL REFERENCES invitations(id),
  sbor_id uuid NOT NULL REFERENCES sbory(id),
  response text NOT NULL CHECK (response IN ('ucast', 'omluva')),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (invitation_id, sbor_id)
);

CREATE TABLE listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sbor_id uuid NOT NULL REFERENCES sbory(id),
  kind text NOT NULL CHECK (kind IN ('prodej', 'hledame')),
  title text NOT NULL,
  price text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  contact text NOT NULL DEFAULT '',
  photo_key text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE listing_replies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES listings(id),
  sbor_id uuid NOT NULL REFERENCES sbory(id),
  author text NOT NULL,
  text text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
