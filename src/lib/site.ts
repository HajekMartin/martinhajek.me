export type Language = 'cs' | 'en';
export type Page = 'home' | 'experience' | 'contact';

export const links = {
  cs: { home: '/cs/', experience: '/cs/zkusenosti/', contact: '/cs/kontakt/' },
  en: { home: '/en/', experience: '/en/experience/', contact: '/en/contact/' },
} as const;

export const labels = {
  cs: {
    home: 'Úvod', experience: 'Zkušenosti', contact: 'Kontakt', role: 'Vývojář',
    nav: 'Hlavní navigace', language: 'Jazyk', skip: 'Přejít na obsah',
    placeholder: 'Obsah připravujeme.', back: 'Zpět na úvod',
    directory: 'Kam dál', detail: 'Práce, projekty a to mezi tím.',
  },
  en: {
    home: 'Home', experience: 'Experience', contact: 'Contact', role: 'Developer',
    nav: 'Main navigation', language: 'Language', skip: 'Skip to content',
    placeholder: 'Content coming soon.', back: 'Back to home',
    directory: 'Explore', detail: 'Work, projects, and everything in between.',
  },
} as const;
