import { describe, expect, it } from "vitest";
import { canSignListingPhoto, listingPhotoPaths } from "./listing-photo-access";

const owner = "11111111-1111-4111-8111-111111111111";
const victim = "22222222-2222-4222-8222-222222222222";
const id = "33333333-3333-4333-8333-333333333333";
const listing = { id, user_id: owner };

describe("private listing photo access", () => {
  it("allows the owner's uploaded listing photo", () => {
    expect(canSignListingPhoto(`${owner}/${id}/1.jpg`, listing)).toBe(true);
  });
  it("never signs another seller's photo referenced by an attacker", () => {
    expect(listingPhotoPaths([{ ...listing, images: [`${victim}/${id}/1.jpg`] }])).toEqual([]);
  });
  it("does not sign photos belonging to a different listing", () => {
    expect(canSignListingPhoto(`${owner}/${victim}/1.jpg`, listing)).toBe(false);
  });
  it("rejects traversal and encoded or malformed paths", () => {
    for (const path of [
      `${owner}/${id}/../private.jpg`, `${owner}/${id}/..`,
      `${owner}/${id}/%2e%2e.jpg`, `${owner}/${id}/photo\\private.jpg`,
      `${owner}/${id}/1.jpg?download=1`, `${owner}/${id}/1.jpg/extra`,
    ]) expect(canSignListingPhoto(path, listing)).toBe(false);
  });
  it("never signs uploads for a listing without an owner", () => {
    expect(canSignListingPhoto(`${owner}/${id}/1.jpg`, { id, user_id: null })).toBe(false);
  });
  it("only sends authorized deduplicated paths to the signer", () => {
    const own = `${owner}/${id}/1.jpg`;
    expect(listingPhotoPaths([{ ...listing, images: [own, own, `${victim}/${id}/secret.jpg`, "https://example.com/photo.jpg"] }])).toEqual([own]);
  });
});