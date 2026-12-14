import type { Language } from './site';

export interface ContactMethod {
  id: string;
  type: 'email' | 'phone' | 'link';
  value: string;
  label: string;
  display_text: string | null;
}

export async function getPublicContacts(db: D1Database, lang: Language): Promise<ContactMethod[]> {
  const { results } = await db.prepare(`
    SELECT c.id, c.type, c.value, t.label, t.display_text
    FROM contact_methods c
    JOIN contact_method_translations t ON t.contact_method_id = c.id
    WHERE c.is_public = 1 AND t.locale = ? AND trim(c.value) <> ''
    ORDER BY c.sort_order, c.id
  `).bind(lang).all<ContactMethod>();
  return results;
}
