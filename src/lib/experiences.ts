import type { Language } from './site';

export interface Experience {
  id: string;
  company: string;
  startDate: string;
  endDate: string | null;
  role: string;
  description: string[];
  sourceUrl: string;
}

export interface ExperienceDatabase {
  prepare(query: string): {
    bind(...values: string[]): {
      all<T>(): Promise<{ results: T[] }>;
    };
  };
}

interface ExperienceRow {
  id: string;
  company: string;
  start_date: string;
  end_date: string | null;
  role: string;
  description: string;
  source_url: string;
}

export async function getExperiences(db: ExperienceDatabase, lang: Language): Promise<Experience[]> {
  const { results } = await db.prepare(`
    SELECT e.id, e.company, e.start_date, e.end_date, e.source_url, t.role, t.description
    FROM work_experiences AS e
    JOIN work_experience_translations AS t ON t.experience_id = e.id
    WHERE t.locale = ?
    ORDER BY e.start_date DESC, e.id ASC
  `).bind(lang).all<ExperienceRow>();

  return results.map((row) => {
    const description: unknown = JSON.parse(row.description);
    if (!Array.isArray(description) || !description.every((paragraph) => typeof paragraph === 'string')) {
      throw new Error('Invalid experience description');
    }
    return {
      id: row.id,
      company: row.company,
      startDate: row.start_date,
      endDate: row.end_date,
      role: row.role,
      description,
      sourceUrl: row.source_url,
    };
  });
}

export async function getExperiencePageData(db: ExperienceDatabase, lang: Language): Promise<{ entries: Experience[]; unavailable: boolean }> {
  try {
    return { entries: await getExperiences(db, lang), unavailable: false };
  } catch {
    return { entries: [], unavailable: true };
  }
}
