/**
 * Menghasilkan inisial maksimal 2 huruf dari nama lengkap pengguna.
 */
export function getUserInitials(name?: string | null): string {
  if (!name || !name.trim()) {
    return 'U';
  }

  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return parts[0].slice(0, 2).toUpperCase();
}
