import Link from "next/link";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import type { Brand } from "@/types/brand";
import type { Store } from "@/types/store";

interface CategoryHeroActionsProps {
  brand: Brand;
  store: Store | undefined;
  overviewLabel: string;
}

export function CategoryHeroActions({ brand, store, overviewLabel }: CategoryHeroActionsProps) {
  const telephoneHref = store?.telephone?.replace(/[^\d+]/g, "") ?? "";
  const canCall = Boolean(
    store?.active &&
      !store.temporarily_closed &&
      /^\+?\d{6,15}$/.test(telephoneHref),
  );

  return (
    <div className="button-row category-hero-actions">
      {canCall && store ? (
        <TrackedLink
          className="button button--primary"
          event="click_phone"
          payload={{ brand: brand.slug, store: store.slug }}
          href={`tel:${telephoneHref}`}
        >
          Позвонить и уточнить наличие
        </TrackedLink>
      ) : (
        <Link className="button button--primary" href="/kontakty/">
          Адрес и контакты
        </Link>
      )}
      <Link className="button button--secondary" href={`/${brand.slug}/`}>
        {overviewLabel}
      </Link>
    </div>
  );
}
