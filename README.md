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

The site speaks Czech and English. The root URL picks a language from your browser preference, and the language switch keeps you on the matching page.

The GitHub repository description and topics are recorded in [`.github/repository-metadata.json`](.github/repository-metadata.json). GitHub does not apply this file automatically; update the repository settings separately when these values change.

## 🗺️ Find your way

- [Technology](#-technology)
- [Local development](#-local-development)
- [Database and migrations](#-database-and-migrations)
- [Deployment](#-deployment)
- [MCP token administration](#-mcp-token-administration)
- [MCP content editing](#-mcp-content-editing)

## 🛠️ Technology

Page illustrations use simple, content-related geometric motifs: milestones for experience, a toolbox for tools, an article for the blog, and speech bubbles for contact. They share the site's green and teal palette and scale down on small screens.

- Astro and TypeScript.
- Cloudflare Workers for deployment and server-side rendering of experience pages.
- Cloudflare D1 for work experience, translations, tools, icons, and blog posts.
- Wrangler for configuration, database migrations, and deployment.

The home page is generated at build time. Experience, tools, blog posts, and contact details are loaded from D1 on each request, so content changes do not require a new build. The contact form is still a draft and does not send messages yet.

## 🚀 Local development

Ready to run the site? You need Node.js 22.23.4 or newer. The project version is specified in `.nvmrc`.

```sh
npm ci
cp .env.example .env
```

Add `D1_DATABASE_ID` to `.env`, then initialize the local database and start the site:

```sh
npm run db:migrate:local
npm run dev
```

Local development uses a separate database in `.wrangler/state`. The Czech version is at `/cs/` and the English version at `/en/`.

| Command | Purpose |
| --- | --- |
| `npm test` | Test configuration, migrations, and experience queries |
| `npm run check` | Check types and Astro templates |
| `npm run build` | Build the Worker and static assets into `dist/` |
| `npm run preview` | Preview the built site locally with D1 |
| `npm run deploy:check` | Build and check deployment without publishing |

## 🗃️ Database and migrations

Contact details live in `contact_methods`, with localized labels and display text in `contact_method_translations`. Only rows with `is_public = 1` appear on the website. Add a translation for each supported locale and set `sort_order` to control the list. GitHub and LinkedIn icons are rendered inline, alongside generic email and phone icons.

The database schema is defined by numbered SQL migrations in `migrations/`. Wrangler applies them in order and records them in the `d1_migrations` table.

```mermaid
erDiagram
    work_experiences ||--o{ work_experience_translations : has
    tools ||--o| tool_icons : has
    blog_posts ||--o{ blog_post_translations : has

    work_experiences {
        text id PK
        text company
        text start_date
        text end_date "nullable"
        text source_url
    }
    work_experience_translations {
        text experience_id PK,FK
        text locale PK "cs or en"
        text role
        text description "JSON array"
    }
    tools {
        text id PK
        text name
        text category
        text url
        text logo_path "legacy, nullable"
        integer sort_order
    }
    tool_icons {
        text tool_id PK,FK
        blob data
        text content_type
    }
    blog_posts {
        text id PK
        text slug "unique"
        text published_at "nullable"
    }
    blog_post_translations {
        text post_id PK,FK
        text locale PK "cs or en"
        text title
        text summary
        text body "plain text"
    }
```

Each experience can have Czech and English translations; each tool can have one icon stored as a BLOB. The site uses an initial as a fallback when a tool has no icon. `logo_path` is a legacy field; the site reads icons from `tool_icons`. Wrangler also maintains `d1_migrations` to track applied migrations.

Blog posts use a shared slug and publication date, with a separate title, summary, and plain-text body for each available language. A null publication date marks a draft; future publication dates are hidden until their time arrives. The site only shows articles translated into the selected language. There is no publishing interface yet.

Tool logos include icons from [Devicon](https://devicon.dev/), [Simple Icons](https://simpleicons.org/), the respective projects, and [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Windows_logo_-_2021.svg). Brand names and logos belong to their respective owners.

Applied migrations are not repeated. Add a new migration for each subsequent schema change; do not modify migrations that have already been deployed. Routine content changes update records in D1.

```sh
npm run cf:config
npx wrangler d1 migrations create martinhajek_me describe_change --config wrangler.generated.json
# Add SQL to the new file, then apply it locally:
npm run db:migrate:local
```

The production deployment applies pending migrations before publishing the Worker. If a migration fails, deployment stops.

## ☁️ Deployment

Production is deployed from the `main` branch through Cloudflare Workers Builds. Configure the `martinhajek-me` Worker's build settings:

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Deploy command | `npm run deploy:ci` |
| Preview command | `npm run deploy:preview` |
| Build secret | `D1_DATABASE_ID` |

`deploy:ci` applies pending migrations and deploys the built Worker. Running `wrangler deploy` alone does not apply database migrations. The build token needs permission to deploy the Worker and write to D1.

Previews use a separate test D1 database and their own `D1_DATABASE_ID` value. The preview command does not apply migrations automatically; the preview database must be initialized beforehand.

`wrangler.jsonc` is a versioned template using JSON syntax. The `cf:config` script inserts the ID from the environment or `.env` into the Git-ignored `wrangler.generated.json`. The build creates the final `dist/server/wrangler.json` configuration used for deployment. The actual database ID, local configuration, and credentials must not be committed to Git.

## 🔐 MCP token administration

The private `/admin/` page creates and revokes individual MCP client tokens. Tokens are shown only once; store them in a password manager. D1 stores only SHA-256 hashes. Revoking one token does not change others.

Protect `/admin` and all its subpaths with a Cloudflare Access self-hosted application. Restrict its policy to your account. The application also verifies the `Cf-Access-Jwt-Assertion` signature, issuer, expiration, and application audience; a missing or invalid assertion denies access. Configure the following Worker runtime bindings for the deployed Worker (these are not build variables):

- `ACCESS_TEAM_DOMAIN`: the Zero Trust team domain, for example `your-team.cloudflareaccess.com`, without `https://`.
- `ACCESS_AUD`: the Application Audience (AUD) tag from the Access application's overview.

Set these in the Cloudflare dashboard as Worker variables, or as Worker secrets with `npx wrangler secret put ACCESS_TEAM_DOMAIN` and `npx wrangler secret put ACCESS_AUD`. The `secret put` command deploys a new Worker version. Apply the D1 migration as part of deployment. Verify the Access policy covers both `/admin` and every `/admin/` subpath, including any direct Worker routes, and test unauthenticated access from a private browser window. The application rejects access if the runtime bindings are absent. Do not put an MCP client bearer token in these settings.

The Wrangler configuration sets `keep_vars: true` so deployments retain dashboard-managed plaintext variables. Secrets are retained separately. Check the deployed version's bindings after deployment. Worker logs contain structured `ACCESS_*` events with presence and format flags, JWKS and signature status, and safe error type and code. `audienceFormatValid` is a diagnostic hint, not an authorization check. Claim checks run after signature verification and stop at the first error; an unchecked claim is not a successful check. Do not log or share JWTs, cookies, or bearer tokens. View the events under Workers & Pages ? the Worker ? Logs ? Live.

For local development, add the same variables to the ignored `.env` file. A local request without a valid Access assertion is denied; do not disable verification in production. Test signed assertions with `npm test`.

## 🤖 MCP content editing

Connect an MCP client using Streamable HTTP at `https://martinhajek.me/mcp/`, with `Authorization: Bearer <token>` on every request. Create a separate token for the client in `/admin/`. This server uses bearer tokens, not OAuth; the client must support custom authorization headers.

### MCP tools

| Tool | Arguments | Purpose |
| --- | --- | --- |
| `content_schema` | None | List the allowed tables, columns and primary keys. |
| `list_content` | `table`, optional `limit` and `offset` | Read rows ordered by primary key, including drafts and private contacts. `limit` defaults to 50 and ranges from 1 to 100. `offset` defaults to 0. |
| `upsert_content` | `table`, `values` | Insert a row or update the supplied fields on a primary-key conflict. The values must also satisfy the database's insert constraints for an existing row. |
| `update_content` | `table`, `keys`, `values` | Update selected non-key fields on an existing row. Supply every primary-key field in `keys`. |
| `delete_content` | `table`, `keys` | Delete a row by its complete primary key. Database cascades can also delete related translations or icons. |

The editable tables are `blog_posts`, `blog_post_translations`, `tools`, `tool_icons`, `contact_methods`, `contact_method_translations`, `work_experiences` and `work_experience_translations`. The token table is not exposed. Call `content_schema` for the available columns and keys. For `tool_icons`, send and receive `data` as base64; decoded images are limited to 256 KiB.

These are MCP tool arguments, not standalone HTTP requests. For example, call `list_content` with:

```json
{ "table": "tools", "limit": 20, "offset": 0 }
```

To change an existing contact, call `update_content` with:

```json
{ "table": "contact_methods", "keys": { "id": "email" }, "values": { "value": "hello@example.com" } }
```

To publish a blog post, create the `blog_posts` row and its translations with `upsert_content`. Set `published_at` to an ISO timestamp, or to `null` for a draft. Add a row in `blog_post_translations` for each supported language. For an existing draft, call `update_content` with:

```json
{ "table": "blog_posts", "keys": { "id": "my-post" }, "values": { "published_at": "2026-12-14T12:00:00Z" } }
```

Anyone holding an active token can read and change all content, including private contacts and drafts. Keep tokens secret and revoke any token that is no longer needed.
