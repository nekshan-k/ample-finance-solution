import { ButtonLink } from "@/components/ui/Button";
import { PageHero } from "@/components/ui/PageHero";

export default function NotFound() {
  return (
    <div className="min-h-[60svh]">
      <PageHero
        title="Page not found"
        lead="The page you are looking for does not exist. These links will get you back on track."
        actions={
          <>
            <ButtonLink href="/">Go to home</ButtonLink>
            <ButtonLink href="/pages/products" variant="secondary">
              See products
            </ButtonLink>
          </>
        }
      />
    </div>
  );
}
