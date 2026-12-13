// Live repo facts written by scripts/sync-projects.mjs into src/generated/repo-meta.json (git-ignored).
// Missing file (sync not run) means no live facts; pages fall back to committed front matter.
export type RepoMeta = {
  visibility: "public" | "private" | "missing";
  archived?: boolean;
  url?: string | null;
  status?: string;
  pushedAt?: string;
  languages?: string[];
  release?: { tag: string; date: string; url: string | null } | null;
};
const files = import.meta.glob("./generated/repo-meta.json", { eager: true, import: "default" }) as Record<string, Record<string, RepoMeta>>;
export const repoMeta: Record<string, RepoMeta> = Object.values(files)[0] ?? {};
