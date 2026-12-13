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

Domovská stránka je pouze úvod a rozcestník. Zkušenosti a kontakt mají samostatné adresy se zástupným obsahem; přepínání jazyků zachovává aktuální stránku. Slidery zatím nejsou implementované. Databáze, MCP, odesílání formuláře ani nasazení nejsou součástí této fáze.
