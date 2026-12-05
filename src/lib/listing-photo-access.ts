type PhotoListing = { id: string; user_id: string | null; images: string[] };

// Uploads belong to both the listing owner and the specific listing.
export function canSignListingPhoto(path: string, listing: Pick<PhotoListing, "id" | "user_id">): boolean {
  if (!listing.user_id) return false;
  const parts = path.split("/");
  const [owner, property, filename] = parts;
  return parts.length === 3
    && owner === listing.user_id
    && property === listing.id
    && typeof filename === "string"
    && /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(filename)
    && !filename.includes("..");
}

export function listingPhotoPaths(listings: PhotoListing[]): string[] {
  return Array.from(new Set(listings.flatMap((listing) =>
    listing.images.filter((path) => canSignListingPhoto(path, listing)),
  )));
}