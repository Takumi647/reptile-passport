import { notFound } from "next/navigation";
import { SharePreview } from "@/components/share/share-preview";
import { fixtureRepository } from "@/lib/reptiles/repository";

export default async function SharePage({ params }: { params: Promise<{ shareId: string }> }) {
  const { shareId } = await params;
  const animal = await fixtureRepository.getAnimal(shareId);

  if (!animal) notFound();

  return <SharePreview animal={animal} />;
}
