import { redirect } from "next/navigation";

export default async function CategorySlugRedirect({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  redirect(`/products?category=${encodeURIComponent(slug)}`);
}
