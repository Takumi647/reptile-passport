import { AnimalsManager } from "@/components/animals/animals-manager";
import { fixtureRepository } from "@/lib/reptiles/repository";

export default async function AnimalsPage() {
  const animals = await fixtureRepository.listAnimals();

  return <AnimalsManager initialAnimals={animals} />;
}
