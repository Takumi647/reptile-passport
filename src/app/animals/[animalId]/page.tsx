import { ManagedAnimalDetailPage } from "@/components/animal-detail/managed-animal-detail-page";
import { fixtureRepository } from "@/lib/reptiles/repository";

export default async function AnimalPage({ params }: { params: Promise<{ animalId: string }> }) {
  const { animalId } = await params;
  const animals = await fixtureRepository.listAnimals();
  const animal = animals.find((candidate) => candidate.id === animalId) ?? null;

  return <ManagedAnimalDetailPage animalId={animalId} initialAnimal={animal} initialAnimals={animals} />;
}
