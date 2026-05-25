export type AnimalsHomeMode = "single" | "comfort" | "collection";

export function getAnimalsHomeMode(count: number): AnimalsHomeMode {
  if (count <= 1) return "single";
  if (count <= 3) return "comfort";
  return "collection";
}
