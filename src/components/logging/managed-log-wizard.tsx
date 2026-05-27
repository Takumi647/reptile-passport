"use client";

import { useManagedAnimals } from "@/lib/reptiles/use-managed-animals";
import type { Animal } from "@/lib/reptiles/types";
import { LogWizard } from "./log-wizard";

export function ManagedLogWizard({
  initialAnimals,
  preselectedAnimalId,
}: {
  initialAnimals: Animal[];
  preselectedAnimalId?: string;
}) {
  const { animals } = useManagedAnimals(initialAnimals);

  return <LogWizard animals={animals} preselectedAnimalId={preselectedAnimalId} />;
}
