CREATE TABLE tools (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('technology', 'project')),
  url TEXT NOT NULL,
  logo_path TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0
);

INSERT INTO tools (id, name, category, url, logo_path, sort_order) VALUES
  ('dotnet', '.NET', 'technology', 'https://dotnet.microsoft.com/', '/icons/dotnet.svg', 10),
  ('typescript', 'TypeScript', 'technology', 'https://www.typescriptlang.org/', '/icons/typescript.svg', 20),
  ('gitlab', 'GitLab', 'technology', 'https://about.gitlab.com/', '/icons/gitlab.svg', 30),
  ('github', 'GitHub', 'technology', 'https://github.com/', '/icons/github.svg', 40),
  ('windows', 'Windows', 'technology', 'https://www.microsoft.com/windows', '/icons/windows.svg', 50),
  ('macos', 'macOS', 'technology', 'https://www.apple.com/macos/', '/icons/apple.svg', 60),
  ('orca', 'Orca', 'project', 'https://orca.dev/', '/icons/orca.ico', 10),
  ('openclaw', 'OpenClaw', 'project', 'https://openclaw.ai/', '/icons/openclaw.svg', 20);
