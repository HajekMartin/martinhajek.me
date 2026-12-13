# martinhajek.me

První návrh osobního webu. Astro, TypeScript, lokálně hostované fonty Inter a JetBrains Mono.

```sh
npm install
cp .env.example .env
# Do .env doplňte D1_DATABASE_ID.
npm run db:migrate:local
npm run dev
```

- `npm run check` — kontrola typů a Astro šablon
- `npm run build` — sestavení Workeru a statických stránek do `dist/`
- `npm run preview` — místní náhled buildu s lokální D1
- `npm test` — testy konfigurace, migrací a čtení zkušeností

Vyžaduje Node.js 22.23.4 nebo novější (`nvm use`, pokud používáte nvm). České a anglické návrhy jsou na `/cs/` a `/en/`. Kořenová adresa volí jazyk podle první preference prohlížeče (čeština, jinak angličtina); bez JavaScriptu zobrazí českou variantu.

Domovská stránka je pouze úvod a rozcestník. Zkušenosti mají samostatnou časovou osu načítanou z D1 při každém požadavku. Kontakt obsahuje návrh formuláře a odkaz na LinkedIn; formulář má neaktivní odesílání a žádné údaje neposílá. Obě stránky jsou česky i anglicky a přepínání jazyků zachovává aktuální stránku. Slidery, MCP a odesílání formuláře zatím nejsou implementované.

## Cloudflare Workers

Web používá Astro a Cloudflare adaptér 14.x, který podporuje náš Wrangler. Stránky zkušeností se vykreslují na Workeru z D1; úvod a kontakty zůstávají statické. Změny zkušeností v databázi se projeví bez nového buildu. Chybějící či nedostupná databáze vrací lokalizovanou stránku se stavem 503. Sessions a Cloudflare Images jsou vypnuté; konfigurace nevyžaduje KV, R2 ani placený Workers tarif.

### Konfigurace D1 mimo Git

`wrangler.jsonc` je veřejná šablona v syntaxi JSON bez komentářů. Skutečné ID se ukládá lokálně do ignorovaného `.env` jako `D1_DATABASE_ID`. Při nasazení z Gitu jej nastavte jako **Secret** v **Settings → Build → Build variables and secrets**, nikoli mezi runtime secrets Workeru.

`npm run cf:config` načte ID z prostředí nebo `.env` a vytvoří ignorovaný `wrangler.generated.json` vedle šablony. Proměnná z prostředí má přednost. Skript ID nevypisuje a při chybějící či neplatné hodnotě skončí chybou. `npm run build` konfiguraci generuje automaticky. Do Gitu patří pouze šablona a prázdný `.env.example`.

Pro ruční databázové příkazy používejte `--config wrangler.generated.json` (po `npm run cf:config`). Build vytváří vlastní finální konfiguraci `dist/server/wrangler.json`; deploy skripty nasazují tento sestavený Worker. Obě generované konfigurace jsou ignorované Gitem. `npm run check` také generuje typy bindingů do ignorované `.astro/`.

### Schéma, migrace a první data

Používáme nativní SQL migrace D1 spravované Wranglerem. Soubory v `migrations/` jsou verzovaná historie změn databáze, kterou lze reprodukovat na prázdné D1:

- `0001_work_experiences.sql` vytvoří `work_experiences` a `work_experience_translations`. Pozice má stabilní ID, firmu, začátek a volitelný konec ve formátu `YYYY-MM` a odkaz na zdroj. Překlady mají jazyk, název pozice a odstavce popisu jako JSON pole textů.
- `0002_import_linkedin_experiences.sql` jednorázově importuje čtyři pozice a osm překladů z LinkedInu. Nepřepisuje se a nespouští při každém startu aplikace.

```sh
npm run db:migrate:local   # lokální D1 v .wrangler/state
npm run db:migrate:remote  # skutečná D1 vybraná přes D1_DATABASE_ID
```

Wrangler provádí migrace v pořadí a zapisuje provedené soubory do `d1_migrations`. Další spuštění aplikuje pouze dosud neprovedené migrace, takže import nevytváří duplicity a neobnovuje původní texty po editaci. Již nasazené migrace neupravujte; každou další změnu schématu přidejte jako nový soubor:

```sh
npm run cf:config
npx wrangler d1 migrations create martinhajek_me popis_zmeny --config wrangler.generated.json
# Doplňte SQL do nového souboru v migrations/, ověřte lokálně a commitněte.
```

Při produkčním deployi se čekající migrace aplikují automaticky před nasazením Workeru, se stejnou sestavenou konfigurací jako samotný deploy. Při chybě migrace se deploy zastaví. Další změny obsahu budou běžné zápisy do D1 přes budoucí MCP, nikoli nové migrace. Databáze není dostupná přímo z prohlížeče a veřejné zapisovací API zatím neexistuje.

### Automaticky z Gitu

V Cloudflare Workers & Pages vytvořte Worker napojený na tento repozitář:

- Název Workeru: `martinhajek-me` (musí odpovídat `wrangler.jsonc`).
- Produkční větev: `main`.
- Kořen projektu: kořen repozitáře.
- Build command: `npm run build`.
- Deploy command: `npm run deploy:ci`.
- Preview command: `npm run deploy:preview`.
- Build secret: `D1_DATABASE_ID` s ID existující databáze. Pro preview buildy nastavte ID samostatné testovací databáze.
- Node.js: `22.23.4` z `.nvmrc`; pokud máte nastavený `NODE_VERSION`, použijte stejnou verzi nebo novější podporovanou verzi.

Cloudflare zajistí instalaci závislostí a přístup pro nasazování. Po prvním nasazení přidejte `martinhajek.me` v nastavení Workeru pod Domains & Routes → Custom domain. Doména musí být spravovaná v příslušném Cloudflare účtu. Hodnota `site` v Astro konfiguraci doménu sama nepřipojuje. Případné `www` nastavte samostatně podle požadovaného chování.

Build token musí mít také oprávnění upravovat D1 kvůli migracím. Preview příkaz nespouští migrace automaticky; před prvním preview inicializujte jeho samostatnou databázi pomocí `db:migrate:remote` s odpovídajícím ID. Produkční nasazení a preview používají svůj vlastní build.

### Z počítače

```sh
npx wrangler login
npm run deploy
```

Příkaz `npm run deploy:check` sestaví web a zkontroluje konfiguraci pomocí Wrangler dry run, bez publikování. Buildy a nasazení musí běžet s podporovanou verzí Node.js.
