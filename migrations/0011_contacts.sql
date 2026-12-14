CREATE TABLE contact_methods (
  id TEXT PRIMARY KEY NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('email', 'phone', 'link')),
  value TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_public INTEGER NOT NULL DEFAULT 0 CHECK (is_public IN (0, 1))
);

CREATE TABLE contact_method_translations (
  contact_method_id TEXT NOT NULL REFERENCES contact_methods(id) ON DELETE CASCADE,
  locale TEXT NOT NULL CHECK (locale IN ('cs', 'en')),
  label TEXT NOT NULL,
  display_text TEXT,
  PRIMARY KEY (contact_method_id, locale)
);

INSERT INTO contact_methods (id, type, value, sort_order, is_public) VALUES
  ('email', 'email', 'martin@martinhajek.me', 10, 1),
  ('phone', 'phone', '+420777325091', 20, 1),
  ('linkedin', 'link', 'https://cz.linkedin.com/in/hajek-martin/en', 30, 1),
  ('github', 'link', 'https://github.com/HajekMartin', 40, 1);

INSERT INTO contact_method_translations (contact_method_id, locale, label, display_text) VALUES
  ('email', 'cs', 'E-mail', NULL), ('email', 'en', 'Email', NULL),
  ('phone', 'cs', 'Telefon', '+420 777 325 091'), ('phone', 'en', 'Phone', '+420 777 325 091'),
  ('linkedin', 'cs', 'LinkedIn', 'Přejít na profil'), ('linkedin', 'en', 'LinkedIn', 'Visit profile'),
  ('github', 'cs', 'GitHub', 'Přejít na profil'), ('github', 'en', 'GitHub', 'Visit profile');
