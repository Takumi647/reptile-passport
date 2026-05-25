import { AnimalsHome } from "@/components/animals/animals-home";
import { fixtureRepository } from "@/lib/reptiles/repository";

export default async function AnimalsPage() {
  const animals = await fixtureRepository.listAnimals();

  return <AnimalsHome animals={animals} />;
}
