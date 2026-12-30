import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { PageHero } from "@/components/ui/PageHero";
import { draftProducts } from "@/content/guides";
import { GuideSections } from "@/features/products/GuideSections";

type Props = { params: { slug: string } };

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(draftProducts).map((slug) => ({ slug }));

const find = (slug: string) => (slug in draftProducts ? draftProducts[slug as keyof typeof draftProducts] : undefined);

export function generateMetadata({ params }: Props): Metadata {
  const product = find(params.slug);
  // Draft copy stays out of search until confirmed.
  return product ? { title: product.name, description: product.lead, robots: { index: false, follow: true } } : {};
}

export default function ProductPage({ params }: Props) {
  const product = find(params.slug);
  if (!product) notFound();

  return (
    <>
      <PageHero
        title={product.title}
        lead={product.lead}
        draft
        crumbs={[{ label: "Products", href: "/pages/products" }, { label: product.name }]}
        actions={<ButtonLink href="/pages/contact">Talk to an advisor</ButtonLink>}
      />
      <GuideSections guide={product.guide} cta={{ title: `Ask about ${product.name}`, text: "Share your goal and our team will explain what is available to you.", label: "Contact us" }} />
    </>
  );
}
