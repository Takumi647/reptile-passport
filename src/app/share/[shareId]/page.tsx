import { ManagedSharePreview } from "@/components/share/managed-share-preview";
import { fixtureRepository } from "@/lib/reptiles/repository";

export default async function SharePage({ params }: { params: Promise<{ shareId: string }> }) {
  const { shareId } = await params;
  const animals = await fixtureRepository.listAnimals();
  const animal = animals.find((candidate) => candidate.id === shareId) ?? null;

  return <ManagedSharePreview initialAnimal={animal} initialAnimals={animals} shareId={shareId} />;
}
