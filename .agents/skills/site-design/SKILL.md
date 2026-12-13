---
name: site-design
description: Apply the visual direction and product constraints when designing or updating martinhajek.me pages and UI components.
---

# Site design

This is Martin Hájek's personal presentation; do not reduce his identity to a developer role, initially aimed at job applications. The home page is an introduction and directory; experience and contact are separate pages. Do not turn the site into a one-page layout or add sliders, features, content, logos, or imagery unless requested.

Use [JetBrains Remote Development](https://www.jetbrains.com/remote-development/) as the primary visual reference. Inspect the live page visually when designing, then compare the result in a browser at desktop and mobile widths. Translate its hierarchy and finish to a personal site, without copying proprietary artwork.

- Start with a neutral black canvas, a dark charcoal navigation bar, white headings and quieter gray body text. Use green where the reference uses purple or pink, but keep the main background neutral.
- Follow the reference's clear hierarchy: confident, tightly composed display headings, readable navigation, restrained body copy, generous section spacing and a deliberate content width. Avoid making every element large or equally prominent.
- Buttons should feel deliberate and polished: pill-shaped, ample horizontal padding, high-contrast primary and quieter secondary treatments, and visible hover and keyboard-focus states. Use accent color selectively.
- Use composition suited to the content. The reference combines a strong hero, structured sections and carefully placed thin-bordered panels; it does not put every item in the same oversized card. Lists, including the tools and projects page, should stay compact and easy to scan, with logos, names and links in rows.
- Avoid generic AI-generated portfolio patterns: repetitive card grids, excessive monospace labels, decorative status indicators, gratuitous gradients and glowing green backgrounds. Do not invent personal claims or add visual ornament merely to fill space. Where a visual is needed, derive its treatment from the reference and the user's brief.

Use the locally hosted Inter and JetBrains Mono fonts already in the project. Make typography expressive through scale, weight, and selective monospace labels; preserve readability on mobile. Do not introduce unlicensed JetBrains fonts or artwork. Keep Czech and English layouts equally usable and check responsive widths and keyboard focus.


## Established home page direction

Use the Remote Development reference closely for proportions and component treatment: a charcoal header, centered large white heading, a short quieter subtitle, a white pill primary action and a black rounded content panel below. Green replaces the reference's purple; the current home uses decorative stepped rounded ribbons at the outer edges, built in CSS. Keep the center and text background black and preserve legibility on small screens. These accents are intentionally limited to the home hero, not a site-wide glow.

The home directory is an open section with a heading and three simple text links with short descriptions, arranged in columns on desktop and stacked on mobile. Do not restore the outlined panel, numbered tiles, repeated large cards or decorative monospace eyebrows. Tools and projects use compact logo/name/link rows. Keep the experience timeline and contact form appropriate to their content. Use existing content only; the user will supply personal copy and photography later.

For future UI changes, compare a desktop and narrow mobile screenshot to the reference, checking heading weight, line lengths, button proportions, panel spacing and restrained accent use. Reuse these treatments instead of introducing a new visual system per page. README and all project skills must stay in English.


## Reference patterns for subpages

Do not treat Remote Development's campaign hero as the template for every page. Consult these additional references visually:
- https://www.jetbrains.com/products/ — strong left-aligned page heading, readable introduction, catalog structure and consistent logo placement. Preserve this site's requested compact tool rows instead of copying the product card grid or adding filters.
- https://www.jetbrains.com/company/contacts/ — clear separation between page introduction and contact information, generous column spacing, underlined text links. Adapt to a simple LinkedIn information column and a form column; do not copy maps or office content.
- https://www.jetbrains.com/company/ — large editorial headings and deliberate section spacing. Adapt the rhythm to the experience timeline while preserving dates, dots and connecting lines.

Subpages stay dark by user preference even where JetBrains uses white. Use left-aligned headings without decorative trailing dots, thin gray section dividers, 28px section titles and body text around 17–20px. On desktop, tools and contact use roughly 1:2 columns; stack them on mobile. Form fields use restrained rectangular borders rather than rounded cards. Keep links visibly interactive and provide keyboard focus. Home ornament should stay at the outer edges, dimmed, with black behind text. No identity labels such as “Developer”. Do not add product filters, animations, forms backend, database changes or new content during visual refinements.

Experience and tools pages use small CSS geometric accents alongside their headings. The experience motif uses overlapping rounded green and teal shapes; retain the continuous timeline and highlight the current position in green. The tools motif uses a few colored shapes to complement the brand logos. Keep tools in a single alphabetical list with consistent logo slots and compact interactive rows, without category headings. On narrow screens scale the motifs down and prioritize readable text.
