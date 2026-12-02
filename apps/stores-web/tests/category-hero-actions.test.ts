import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CategoryHeroActions } from "@/components/stores/CategoryHeroActions";
import { mockBrands, mockStores } from "@/lib/data/mock-data";

const labels: Record<string, string> = {
  amper: "Разделы «Ампера»",
  ventil: "Разделы «Вентиля»",
  "metiz-market": "Разделы «Метиз Маркета»",
};

test("category headers offer an actual telephone call for every Amursk commercial store", () => {
  for (const [slug, overviewLabel] of Object.entries(labels)) {
    const brand = mockBrands.find(item => item.slug === slug);
    assert.ok(brand);
    const store = mockStores.find(item => item.brand_id === brand.id);
    assert.ok(store?.telephone);
    const markup = renderToStaticMarkup(h(CategoryHeroActions, { brand, store, overviewLabel }));
    const telephone = store.telephone.replace(/[^\d+]/g, "");
    assert.ok(markup.includes(`href="tel:${telephone}"`), `missing call for ${slug}`);
    assert.match(markup, new RegExp(`href="/${slug}/?"`), `missing overview for ${slug}`);
    assert.ok(markup.includes("Позвонить и уточнить наличие"));
    assert.ok(markup.includes("category-hero-actions"), "mobile-specific button layout missing");
    assert.ok(!markup.includes("Миска"), `store data leaked into ${slug}`);
  }
});

test("unknown, invalid, or inactive phone never creates a dial link", () => {
  const brand = mockBrands.find(item => item.slug === "amper");
  assert.ok(brand);
  const original = mockStores.find(item => item.brand_id === brand.id);
  assert.ok(original);
  for (const store of [
    undefined,
    { ...original, telephone: null },
    { ...original, telephone: "123" },
    { ...original, temporarily_closed: true },
    { ...original, active: false },
  ]) {
    const markup = renderToStaticMarkup(h(CategoryHeroActions, { brand, store, overviewLabel: "Разделы магазина" }));
    assert.ok(!markup.includes('href="tel:'), "unexpected dial action");
    assert.match(markup, /href="\/kontakty\/?"/, "contact fallback missing");
  }
});
