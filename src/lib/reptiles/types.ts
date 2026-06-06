import type { GeneticInheritanceMode } from "./genetic-calculator";

export type AnimalStatus = "active" | "watch" | "shedding" | "retired" | "deceased";

export type Sex = "male" | "female" | "unknown";

export type GeneKind = "visible" | "het" | "possible_het";

export type EvidenceSource =
  | "not_recorded"
  | "seller_reported"
  | "proved_by_breeding"
  | "documented"
  | "inferred";

export type GeneRecord = {
  id: string;
  name: string;
  kind: GeneKind;
  confidence: EvidenceSource;
  evidenceFileIds: string[];
  inheritance?: GeneticInheritanceMode;
};

export type LineageGeneNotes = {
  dam: GeneRecord[];
  sire: GeneRecord[];
};

export type BreedingEventType = "pairing" | "laying" | "hatching" | "first-feeding" | "note";

export type BreedingEvent = {
  id: string;
  date: string;
  eventType: BreedingEventType;
  partnerId: string | null;
  notes: string;
};

export type AnimalAttachmentKind =
  | "photo"
  | "shed"
  | "health"
  | "purchase"
  | "genetics"
  | "vet"
  | "other";

export type AnimalAttachment = {
  id: string;
  name: string;
  kind: AnimalAttachmentKind;
  mimeType: string;
  dataUrl: string;
  note: string;
  createdAt: string;
  linkedRecordId: string | null;
};

export type Animal = {
  id: string;
  name: string;
  species: string;
  morph: string | null;
  sex: Sex;
  status: AnimalStatus;
  photoUrl: string | null;
  acquiredDate: string | null;
  hatchDate: string | null;
  location: string | null;
  sireId: string | null;
  damId: string | null;
  clutchId: string | null;
  genes: GeneRecord[];
  lineageGeneNotes?: LineageGeneNotes;
  breedingEvents?: BreedingEvent[];
  attachments?: AnimalAttachment[];
};

export type RecordTypeId =
  | "feeding"
  | "weight"
  | "length"
  | "waste"
  | "shed"
  | "cleaning"
  | "health";
