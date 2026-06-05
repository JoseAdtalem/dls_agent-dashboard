export type AppConfig = {
  storage: "local" | "neon";
  adminKeyRequired: boolean;
  localFile: string | null;
};

export async function fetchAppConfig(): Promise<AppConfig> {
  const base =
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
    (typeof window !== "undefined" ? window.location.origin : "");
  const response = await fetch(`${base}/api/config/`, { cache: "no-store" });
  if (!response.ok) {
    throw new Error("Failed to load app config");
  }
  return response.json() as Promise<AppConfig>;
}
