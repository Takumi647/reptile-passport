import { CalendarView } from "@/components/calendar/calendar-view";
import { fixtureRepository } from "@/lib/reptiles/repository";

export default async function CalendarPage() {
  const animals = await fixtureRepository.listAnimals();

  return <CalendarView initialAnimals={animals} />;
}
