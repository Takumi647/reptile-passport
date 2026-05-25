import { notFound } from "next/navigation";
import { AnimalDetailPage } from "@/components/animal-detail/animal-detail-page";
import { fixtureRepository } from "@/lib/reptiles/repository";

export default async function AnimalPage({ params }: { params: Promise<{ animalId: string }> }) {
  const { animalId } = await params;
  const animal = await fixtureRepository.getAnimal(animalId);

  if (!animal) notFound();

  return <AnimalDetailPage animal={animal} />;
}
