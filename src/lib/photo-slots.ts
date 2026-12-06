// No Node imports here: client components import this list too.
export const PHOTO_SLOTS = [
  "gapura",
  "teras",
  "meja",
  "couple-1",
  "couple-2",
  "couple-3",
  "couple-4",
  "couple-5",
  "couple-6",
] as const;
export type PhotoSlot = (typeof PHOTO_SLOTS)[number];
export type PhotoUrls = Partial<Record<PhotoSlot, string>>;
