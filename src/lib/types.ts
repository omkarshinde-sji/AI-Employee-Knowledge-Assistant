export type Department = "engineering" | "hr" | "operations";
export type UserRole = "employee" | "admin";
export type KnowledgeSource = "jira" | "github" | "drive" | "outlook" | "kb" | "upload";

export type Profile = {
  id: string;
  email: string;
  full_name: string;
  title: string;
  department: Department;
  role: UserRole;
};

export type Connector = {
  id: number;
  slug: string;
  name: string;
  description: string;
  status: "connected" | "syncing" | "error";
  last_synced_at: string;
  document_count: number;
};

export type DocumentRecord = {
  id: number;
  title: string;
  source: KnowledgeSource;
  url: string;
  team: string;
  visibility: "company" | "department";
  summary: string;
  content: string;
  updated_at: string;
};

export type Citation = {
  document_id: number;
  chunk_id: number;
  title: string;
  source: KnowledgeSource;
  url: string;
  heading: string | null;
  excerpt: string;
};

export type ChatMessage = {
  id?: number;
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
};

export type SearchHit = {
  chunk_id: number;
  document_id: number;
  title: string;
  heading: string | null;
  content: string;
  source: KnowledgeSource;
  url: string;
  team: string;
  score: number;
};
