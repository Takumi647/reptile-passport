import type { Animal } from "./types";

export const fixtureAnimals: Animal[] = [
  {
    id: "mochi",
    name: "Mochi",
    species: "Ball Python",
    morph: "Normal",
    sex: "unknown",
    status: "active",
    photoUrl: null,
    acquiredDate: "2026-05-01",
    hatchDate: null,
    location: "Rack A1",
    sireId: null,
    damId: null,
    clutchId: null,
    genes: [],
  },
  {
    id: "nori",
    name: "Nori",
    species: "Corn Snake",
    morph: "Amelanistic",
    sex: "female",
    status: "shedding",
    photoUrl: null,
    acquiredDate: "2026-04-12",
    hatchDate: "2025-09-18",
    location: "Rack A2",
    sireId: null,
    damId: null,
    clutchId: "clutch-2025-a",
    genes: [
      {
        id: "amel",
        name: "Amel",
        kind: "visible",
        confidence: "documented",
        evidenceFileIds: [],
      },
    ],
  },
];
