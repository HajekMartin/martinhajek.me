<div align="center">

<h1><img src="docs/readme-header.svg" alt="martinhajek.me — a personal website" width="100%"></h1>

**A little corner of the web for experience, ideas, and useful discoveries. ✨**

[Visit the website](https://martinhajek.me) · [Czech](https://martinhajek.me/cs/) · [English](https://martinhajek.me/en/)

</div>

---

Welcome to Martin Hájek's personal website! Take a look around:

- 🧭 **Experience** — follow the work timeline.
- 🧰 **Tools** — explore useful tools and interesting projects.
- ✍️ **Blog** — read ideas and discoveries.
- 💬 **Contact** — find a LinkedIn link and a contact form draft.

- 🌐 **Languages** — Czech and English. The root URL uses your browser preference.
- 🔄 The language switch keeps you on the matching page.

GitHub description and topics are saved in [`.github/repository-metadata.json`](.github/repository-metadata.json). Update GitHub settings separately; the file does not sync automatically.

## 🗺️ Find your way

- [Technology](#-technology)
- [Local development](#-local-development)
- [Database and migrations](#-database-and-migrations)
- [Deployment](#-deployment)
- [MCP token administration](#-mcp-token-administration)
- [MCP content editing](#-mcp-content-editing)

## 🛠️ Technology

- Astro and TypeScript.
- Cloudflare Workers for deployment and server-side rendering of experience pages.
- Cloudflare D1 for work experience, translations, tools, icons, and blog posts.
- Wrangler for configuration, database migrations, and deployment.

- The home page is built ahead of time. Other content is loaded from D1 on each request.
- The contact form is a draft. It does not send messages yet.

## 🚀 Local development

You need Node.js 22.23.4 or newer. See `.nvmrc` for the project version.

```sh
npm ci
cp .env.example .env
```

Add `D1_DATABASE_ID` to `.env`, then initialize the local database and start the site:

```sh
npm run db:migrate:local
npm run dev
```

- Local D1 data lives in `.wrangler/state`.
- Open `/cs/` for Czech or `/en/` for English.

| Command | Purpose |
| --- | --- |
| `npm test` | Test configuration, migrations, and experience queries |
| `npm run check` | Check types and Astro templates |
| `npm run build` | Build the Worker and static assets into `dist/` |
| `npm run preview` | Preview the built site locally with D1 |
| `npm run deploy:check` | Build and check deployment without publishing |

## 🗃️ Database and migrations

- Content lives in Cloudflare D1. Translations support Czech and English.
- SQL migrations live in `migrations/`. Never change a deployed migration.
- Content updates do not need a new build.
- See the [operations guide](docs/operations.md#-database-and-migrations) for the schema and migration steps.

## ☁️ Deployment

- Cloudflare Workers Builds deploys from `main`.
- Production deployment applies pending migrations first.
- Previews use a separate D1 database. Initialize it before deploying.
- See the [operations guide](docs/operations.md#-deployment) for build settings and secrets.

## 🔐 MCP token administration

- Create and revoke client tokens at `/admin/`. Store each token safely: it is shown only once.
- Protect `/admin` and its subpaths with Cloudflare Access.
- See the [operations guide](docs/operations.md#-mcp-token-administration) for required bindings and security checks.

## 🤖 MCP content editing

- Connect an MCP client to `https://martinhajek.me/mcp/` using Streamable HTTP.
- Send `Authorization: Bearer <token>` with every request. Create a separate token for each client.
- The server can read and edit site content, including drafts and private contacts.
- See the [operations guide](docs/operations.md#-mcp-content-editing) for tools, examples, and access details.
