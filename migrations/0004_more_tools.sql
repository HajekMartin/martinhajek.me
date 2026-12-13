UPDATE tools SET category = 'technology', sort_order = 70 WHERE id = 'orca';
UPDATE tools SET category = 'technology', sort_order = 80 WHERE id = 'openclaw';

INSERT INTO tools (id, name, category, url, logo_path, sort_order) VALUES
  ('codex', 'Codex', 'technology', 'https://openai.com/codex/', NULL, 100),
  ('claude', 'Claude', 'technology', 'https://claude.ai/', '/icons/claude.svg', 110),
  ('hermes', 'Hermes Agent', 'technology', 'https://hermes-agent.nousresearch.com/', '/icons/hermes.ico', 120),
  ('aws', 'AWS', 'technology', 'https://aws.amazon.com/', '/icons/aws.svg', 130),
  ('azure', 'Microsoft Azure', 'technology', 'https://azure.microsoft.com/', '/icons/azure.svg', 140),
  ('mssql', 'Microsoft SQL Server', 'technology', 'https://www.microsoft.com/sql-server', '/icons/mssql.svg', 150),
  ('mariadb', 'MariaDB', 'technology', 'https://mariadb.org/', '/icons/mariadb.svg', 160),
  ('postgresql', 'PostgreSQL', 'technology', 'https://www.postgresql.org/', '/icons/postgresql.svg', 170),
  ('docker', 'Docker', 'technology', 'https://www.docker.com/', '/icons/docker.svg', 180),
  ('visualstudio', 'Visual Studio', 'technology', 'https://visualstudio.microsoft.com/', '/icons/visualstudio.svg', 190),
  ('vscode', 'Visual Studio Code', 'technology', 'https://code.visualstudio.com/', '/icons/vscode.svg', 200),
  ('ubuntu', 'Ubuntu', 'technology', 'https://ubuntu.com/', '/icons/ubuntu.svg', 210),
  ('python', 'Python', 'technology', 'https://www.python.org/', '/icons/python.svg', 220),
  ('javascript', 'JavaScript', 'technology', 'https://developer.mozilla.org/docs/Web/JavaScript', '/icons/javascript.svg', 230),
  ('alibabacloud', 'Alibaba Cloud', 'technology', 'https://www.alibabacloud.com/', '/icons/alibabacloud.svg', 240),
  ('cloudflare', 'Cloudflare', 'technology', 'https://www.cloudflare.com/', '/icons/cloudflare.svg', 250)
ON CONFLICT(id) DO NOTHING;
