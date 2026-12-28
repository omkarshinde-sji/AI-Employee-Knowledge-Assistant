# Helix — AI Employee Knowledge Assistant

Helix helps employees find company knowledge without hunting across Jira, GitHub, Google Drive, Outlook, and the internal KB. Ask a question in natural language and get a grounded answer with source links.

This hackathon build uses a seeded Northstar Technologies corpus so the demo is reliable. Supabase is the backend for Auth, Postgres, pgvector, Storage, and Edge Functions. OpenAI generates embeddings and answers.

Project: [AI-Employee-Knowledge-Assistant](https://supabase.com/dashboard/project/rhhjaevwngqogtxpdoco)

## Run locally

```bash
npm install
npm run dev
```

The app starts at [http://localhost:3000](http://localhost:3000).

## Supabase setup

1. Use project `rhhjaevwngqogtxpdoco`. Do not reuse an unrelated existing project.
2. Apply [`supabase/migrations/20261228150000_init.sql`](supabase/migrations/20261228150000_init.sql) and [`supabase/migrations/20261228163000_sync_profile_metadata.sql`](supabase/migrations/20261228163000_sync_profile_metadata.sql).
3. Copy `.env.example` to `.env.local` and fill in:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://rhhjaevwngqogtxpdoco.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
OPENAI_API_KEY=
```

4. Deploy Edge Functions and set the OpenAI secret:

```bash
supabase functions deploy --remote=rhhjaevwngqogtxpdoco --use-api --yes
supabase secrets set --env-file supabase/functions/.env --remote=rhhjaevwngqogtxpdoco --yes
```

5. Restart `npm run dev`.
6. Add a valid `OPENAI_API_KEY`, then seed demo users, documents, and embeddings:

```bash
npm run seed
```

If local OpenAI access is unavailable, invoke the hosted `seed` function with the project secret key on the `apikey` header.

Chat and ingest run as authenticated Edge Functions (`chat`, `ingest`). The Next.js `/api/chat` and `/api/ingest` routes forward the signed-in user session.

## Demo accounts

Password for every account: `HelixDemo#2026`

- New hire: `nina.patel@northstar.demo`
- Staff engineer: `arjun.mehta@northstar.demo`
- HR admin: `meera.iyer@northstar.demo`

## Judge walkthrough

1. Sign in as Nina and ask: “How do I get production access?”
2. Sign in as Arjun and ask: “How does Payments API authentication work?”
3. Ask Meera about PTO, then sign in as Nina and confirm HR-only policy stays hidden.
4. Capture a handover note, then ask a follow-up that cites the new document.
5. Open Insights to show questions answered, sources used, and knowledge gaps.
