export default function SetupPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6">
      <div className="panel p-8">
        <p className="text-sm uppercase tracking-[0.2em] text-[#3ee0c4]">Setup</p>
        <h1 className="mt-3 text-3xl font-semibold">Connect Helix to Supabase</h1>
        <p className="mt-3 leading-7 muted">
          Create a Supabase project, run the SQL migration, add your keys to
          `.env.local`, then restart `npm run dev`. After that, run `npm run seed`.
        </p>
        <ol className="mt-6 list-decimal space-y-3 pl-5 text-sm leading-7">
          <li>Use the Helix Supabase project `rhhjaevwngqogtxpdoco`.</li>
          <li>Apply `supabase/migrations/20261228150000_init.sql`.</li>
          <li>Copy the project URL, publishable key, and secret key into `.env.local`.</li>
          <li>Add your `OPENAI_API_KEY`, then deploy the `chat`, `ingest`, and `seed` Edge Functions.</li>
          <li>Restart the app and run `npm run seed`.</li>
        </ol>
      </div>
    </main>
  );
}
