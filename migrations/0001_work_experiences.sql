CREATE TABLE work_experiences (
  id TEXT PRIMARY KEY NOT NULL,
  company TEXT NOT NULL,
  start_date TEXT NOT NULL CHECK (
    start_date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]'
    AND substr(start_date, 6, 2) BETWEEN '01' AND '12'
  ),
  end_date TEXT CHECK (
    end_date IS NULL OR (
      end_date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]'
      AND substr(end_date, 6, 2) BETWEEN '01' AND '12'
      AND end_date >= start_date
    )
  ),
  source_url TEXT NOT NULL
);

CREATE TABLE work_experience_translations (
  experience_id TEXT NOT NULL REFERENCES work_experiences(id) ON DELETE CASCADE,
  locale TEXT NOT NULL CHECK (locale IN ('cs', 'en')),
  role TEXT NOT NULL,
  description TEXT NOT NULL CHECK (json_valid(description) AND json_type(description) = 'array'),
  PRIMARY KEY (experience_id, locale)
);
