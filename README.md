# Document Management Backend

Express + Sequelize + PostgreSQL API with Supabase Storage for optional uploaded files.

## 1. Requirements

- Node.js 18+
- PostgreSQL database (Supabase PostgreSQL works)
- Supabase project with a **private** Storage bucket named `documents`

## 2. Install and configure

```bash
npm install
cp .env.example .env
```

Fill in `.env`:
- `DATABASE_URL`: PostgreSQL connection string
- `SUPABASE_URL`: project URL
- `SUPABASE_SERVICE_ROLE_KEY`: server-side service role key (never put this in React)
- `FRONTEND_URL`: your frontend origin

For a local PostgreSQL server without SSL, add `DB_SSL=false` to `.env`.

## 3. Run

```bash
npm run dev
```

The API runs at `http://localhost:5000`.

## 4. Endpoints

Base URL: `http://localhost:5000/api/documents`

| Method | Path | Purpose |
|---|---|---|
| POST | `/` | Create document; optionally upload a file |
| GET | `/` | List documents |
| GET | `/:id` | Get one document and a temporary download URL |
| PUT | `/:id` | Update title/content; optionally replace file |
| DELETE | `/:id` | Delete document and its stored file |

### Create document

Send `multipart/form-data`:
- `title` (text, optional)
- `content` (text, optional; Tiptap HTML)
- `ownerEmail` (text, required)
- `file` (file, optional; `.docx`, `.txt`, `.md`, max 10 MB)

A document can be created without a file. Its editor content is stored in PostgreSQL.

### Update document

Send `multipart/form-data` or JSON. For JSON requests, omit the `file` field. `content` can be an empty string to clear the editor content.

## Important security note

This is a starter backend, not a production-secure multi-user service. There is no authentication or authorization yet: `ownerEmail` comes from the client, and the list endpoint currently returns all documents. Add authentication and enforce owner/share permissions before deploying with real user data. Also replace `sequelize.sync()` with migrations for production schema management.

File extension validation is basic and is not a substitute for content/MIME inspection or malware scanning.
