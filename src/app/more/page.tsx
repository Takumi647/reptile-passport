import { MoreGroups } from "@/components/more/more-groups";

export default async function MorePage({
  searchParams,
}: {
  searchParams?: Promise<{ back?: string | string[] }>;
}) {
  const params = await searchParams;
  const backParam = Array.isArray(params?.back) ? params.back[0] : params?.back;
  const backHref = isSafeInternalBackHref(backParam) ? backParam : "/animals";

  return <MoreGroups backHref={backHref} />;
}

function isSafeInternalBackHref(value: string | undefined): value is string {
  return Boolean(value?.startsWith("/") && !value.startsWith("//"));
}
