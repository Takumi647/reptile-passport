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
};

export type RecordTypeId =
  | "feeding"
  | "weight"
  | "length"
  | "waste"
  | "shed"
  | "cleaning"
  | "health";
