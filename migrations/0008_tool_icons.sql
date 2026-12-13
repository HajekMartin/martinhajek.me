CREATE TABLE tool_icons (
  tool_id TEXT PRIMARY KEY NOT NULL REFERENCES tools(id) ON DELETE CASCADE,
  data BLOB NOT NULL CHECK (length(data) BETWEEN 1 AND 262144),
  content_type TEXT NOT NULL CHECK (content_type IN ('image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'image/x-icon'))
);
