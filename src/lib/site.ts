export type Language = 'cs' | 'en';
export type Page = 'home' | 'experience' | 'stack' | 'contact';

export const links = {
  cs: { home: '/cs/', experience: '/cs/zkusenosti/', stack: '/cs/nastroje/', contact: '/cs/kontakt/' },
  en: { home: '/en/', experience: '/en/experience/', stack: '/en/tools/', contact: '/en/contact/' },
} as const;

export const labels = {
  cs: {
    home: 'Úvod', experience: 'Zkušenosti', stack: 'Nástroje', contact: 'Kontakt',
    nav: 'Hlavní navigace', language: 'Jazyk', skip: 'Přejít na obsah',
    placeholder: 'Obsah připravujeme.', back: 'Zpět na úvod',
    directory: 'Prozkoumat', detail: 'Práce, projekty a to mezi tím.',
  },
  en: {
    home: 'Home', experience: 'Experience', stack: 'Tools', contact: 'Contact',
    nav: 'Main navigation', language: 'Language', skip: 'Skip to content',
    placeholder: 'Content coming soon.', back: 'Back to home',
    directory: 'Explore', detail: 'Work, projects, and everything in between.',
  },
} as const;
