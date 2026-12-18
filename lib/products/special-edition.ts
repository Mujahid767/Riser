/**
 * "Special Edition" is a cross-category collection. It is stored as a tag on the product so
 * it is an OR condition with the product's normal category (e.g. a product can be in
 * "baby-frock" AND "special-edition"). No database migration is needed — it reuses the
 * existing `tags` column.
 */
export const SPECIAL_EDITION_TAG = "special-edition";
export const SPECIAL_EDITION_SLUG = "special-edition";
export const SPECIAL_EDITION_HREF_SLUG = "special-category";

/** "Gift Edition" works exactly like Special Edition: a cross-category collection stored as a tag. */
export const GIFT_EDITION_TAG = "gift-edition";
export const GIFT_EDITION_SLUG = "gift-edition";

export function isGiftEdition(tags?: readonly string[] | null): boolean {
  return Array.isArray(tags) && tags.some((t) => t === GIFT_EDITION_TAG);
}

export function withGiftEditionTag(tags: readonly string[] | undefined, on: boolean): string[] {
  const rest = (tags ?? []).filter((t) => t !== GIFT_EDITION_TAG);
  return on ? [...rest, GIFT_EDITION_TAG] : rest;
}

export function isSpecialEditionCategory(category?: string | null): boolean {
  return category === SPECIAL_EDITION_SLUG || category === SPECIAL_EDITION_HREF_SLUG;
}

export function normalizeStoreCategory(category?: string | null): string {
  if (!category) return "all";
  return isSpecialEditionCategory(category) ? SPECIAL_EDITION_SLUG : category;
}

export const NEW_ARRIVAL_TABS = [
  { label: "ALL NEW DROPS", category: "all" },
  { label: "SPECIAL EDITION", category: SPECIAL_EDITION_SLUG },
  { label: "GIFT EDITION", category: GIFT_EDITION_SLUG },
  { label: "NAYRA & SKIRT", category: "nayra-dress-skirt" },
  { label: "BABY FROCKS", category: "baby-frock" },
  { label: "BABY PARTY FROCK", category: "baby-party-frock" },
  { label: "KIDS TWO-PIECE", category: "two-piece-kids" },
  { label: "THREE-PIECE SUITS", category: "three-piece-kids" },
  { label: "TWO-PIECE CO-ORDS", category: "adult-two-piece" },
  { label: "SHORT TOPS", category: "short-tops" },
  { label: "ADULT ONE-PIECE", category: "adult-one-piece" },
] as const;

export function isSpecialEdition(tags?: readonly string[] | null): boolean {
  return Array.isArray(tags) && tags.some((t) => t === SPECIAL_EDITION_TAG);
}

/** Returns a new tag list with the special-edition tag added/removed; other tags are untouched. */
export function withSpecialEditionTag(tags: readonly string[] | undefined, on: boolean): string[] {
  const rest = (tags ?? []).filter((t) => t !== SPECIAL_EDITION_TAG);
  return on ? [...rest, SPECIAL_EDITION_TAG] : rest;
}
