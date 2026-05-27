import { ManagedLogWizard } from "@/components/logging/managed-log-wizard";
import { fixtureRepository } from "@/lib/reptiles/repository";

type LogPageProps = {
  searchParams?: Promise<{
    animalId?: string | string[];
  }>;
};

export default async function LogPage({ searchParams }: LogPageProps) {
  const animals = await fixtureRepository.listAnimals();
  const params = await searchParams;
  const animalId = Array.isArray(params?.animalId) ? params.animalId[0] : params?.animalId;

  return <ManagedLogWizard initialAnimals={animals} preselectedAnimalId={animalId} />;
}
