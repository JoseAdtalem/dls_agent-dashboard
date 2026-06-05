/** True when no Neon DATABASE_URL — cards are stored in data/local-items.json */
export function isLocalFileStorage(): boolean {
  return !process.env.DATABASE_URL?.trim();
}

export function isAdminKeyRequired(): boolean {
  if (isLocalFileStorage()) {
    return false;
  }
  return Boolean(process.env.ADMIN_API_KEY?.trim());
}
