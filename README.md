# martinhajek.me

První návrh osobního webu. Astro, TypeScript, lokálně hostované fonty Inter a JetBrains Mono.

```sh
npm install
npm run dev
```

- `npm run check` — kontrola typů a Astro šablon
- `npm run build` — statický build do `dist/`
- `npm run preview` — náhled buildu

Vyžaduje Node.js 22.23.4 nebo novější (`nvm use`, pokud používáte nvm). České a anglické návrhy jsou na `/cs/` a `/en/`. Kořenová adresa volí jazyk podle první preference prohlížeče (čeština, jinak angličtina); bez JavaScriptu zobrazí českou variantu.

Domovská stránka je pouze úvod a rozcestník. Zkušenosti a kontakt mají samostatné adresy se zástupným obsahem; přepínání jazyků zachovává aktuální stránku. Slidery zatím nejsou implementované. Databáze, MCP ani odesílání formuláře nejsou součástí této fáze.

## Cloudflare Workers

Současná verze se nasazuje jako statické soubory přes Workers Static Assets. Nepotřebuje Cloudflare adaptér pro Astro, databázi, runtime secrets ani placený Workers tarif.

### Automaticky z Gitu

V Cloudflare Workers & Pages vytvořte Worker napojený na tento repozitář:

- Název Workeru: `martinhajek-me` (musí odpovídat `wrangler.jsonc`).
- Produkční větev: `main`.
- Kořen projektu: kořen repozitáře.
- Build command: `npm run build`.
- Deploy command: `npx wrangler deploy`.
- Node.js: `22.23.4` z `.nvmrc`; pokud máte nastavený `NODE_VERSION`, použijte stejnou verzi nebo novější podporovanou verzi.

Cloudflare zajistí instalaci závislostí a přístup pro nasazování. Po prvním nasazení přidejte `martinhajek.me` v nastavení Workeru pod Domains & Routes → Custom domain. Doména musí být spravovaná v příslušném Cloudflare účtu. Hodnota `site` v Astro konfiguraci doménu sama nepřipojuje. Případné `www` nastavte samostatně podle požadovaného chování.

### Z počítače

```sh
npx wrangler login
npm run deploy
```

Příkaz `npm run deploy:check` sestaví web a zkontroluje konfiguraci pomocí Wrangler dry run, bez publikování. Buildy a nasazení musí běžet s podporovanou verzí Node.js.
