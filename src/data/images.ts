/** Unsplash helper — one canonical builder so every image gets consistent sizing. */
export function unsplash(id: string, w = 1600): string {
  return `https://images.unsplash.com/${id}?q=80&w=${w}&auto=format&fit=crop`;
}

export const IMAGES = {
  architecture: unsplash("photo-1600607686527-6fb886090705"),
  darkProduct: unsplash("photo-1516035069371-29a1b244cc32"),
  retroTech: unsplash("photo-1550745165-9bc0b252726f"),
  interior: unsplash("photo-1618220179428-22790b461013"),
  editorial: unsplash("photo-1534528741775-53994a69daeb"),
  landscape: unsplash("photo-1493246507139-91e8fad9978e"),
} as const;
