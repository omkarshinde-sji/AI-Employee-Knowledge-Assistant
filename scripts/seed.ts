import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";
import OpenAI from "openai";
import { CONNECTORS, DEMO_USERS, DOCUMENTS } from "../data/northstar/corpus";
import { chunkText } from "../src/lib/chunk";

config({ path: ".env.local" });

function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name} in .env.local`);
  return value;
}

async function embedAll(openai: OpenAI, texts: string[]) {
  const embeddings: number[][] = [];
  for (let i = 0; i < texts.length; i += 20) {
    const batch = texts.slice(i, i + 20);
    const response = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: batch,
    });
    embeddings.push(
      ...response.data.sort((a, b) => a.index - b.index).map((item) => item.embedding),
    );
  }
  return embeddings;
}

async function main() {
  const url = required("NEXT_PUBLIC_SUPABASE_URL");
  const secret = required("SUPABASE_SECRET_KEY");
  const openai = new OpenAI({ apiKey: required("OPENAI_API_KEY") });
  const supabase = createClient(url, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  for (const user of DEMO_USERS) {
    const { data: existing, error: listError } = await supabase.auth.admin.listUsers();
    if (listError) throw listError;
    const found = existing.users.find((item) => item.email === user.email);
    const metadata = {
      full_name: user.full_name,
      title: user.title,
      department: user.department,
      role: user.role,
    };

    let userId = found?.id;
    if (!found) {
      const { data, error } = await supabase.auth.admin.createUser({
        email: user.email,
        password: user.password,
        email_confirm: true,
        app_metadata: metadata,
      });
      if (error || !data.user) throw error ?? new Error("Could not create user");
      userId = data.user.id;
    } else {
      await supabase.auth.admin.updateUserById(found.id, {
        password: user.password,
        app_metadata: metadata,
      });
    }

    const { error: profileError } = await supabase.from("profiles").upsert({
      id: userId,
      email: user.email,
      ...metadata,
    });
    if (profileError) throw profileError;
  }

  await supabase.from("document_chunks").delete().neq("id", 0);
  await supabase.from("documents").delete().neq("id", 0);
  await supabase.from("connectors").delete().neq("id", 0);

  const counts = Object.fromEntries(CONNECTORS.map((connector) => [connector.slug, 0]));
  for (const doc of DOCUMENTS) {
    counts[doc.source] = (counts[doc.source] ?? 0) + 1;
  }

  const { error: connectorError } = await supabase.from("connectors").insert(
    CONNECTORS.map((connector) => ({
      ...connector,
      status: "connected",
      last_synced_at: new Date().toISOString(),
      document_count: counts[connector.slug] ?? 0,
    })),
  );
  if (connectorError) throw connectorError;

  for (const doc of DOCUMENTS) {
    const { data: inserted, error } = await supabase
      .from("documents")
      .insert(doc)
      .select("id")
      .single();
    if (error || !inserted) throw error ?? new Error("Failed to insert document");

    const chunks = chunkText(`${doc.title}\n\n${doc.content}`);
    const embeddings = await embedAll(
      openai,
      chunks.map((chunk) => chunk.content),
    );

    const { error: chunkError } = await supabase.from("document_chunks").insert(
      chunks.map((chunk, index) => ({
        document_id: inserted.id,
        heading: chunk.heading,
        content: chunk.content,
        chunk_index: index,
        embedding: embeddings[index],
      })),
    );
    if (chunkError) throw chunkError;
    console.log(`Indexed ${doc.title}`);
  }

  console.log("Seed complete. Demo password for all accounts: HelixDemo#2026");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
