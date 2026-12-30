import { catalogue } from "./template-config";
export type Category = string;
export type Occasion = string;
export type ComplementId = keyof typeof catalogue.complements;
export interface Complement { id: ComplementId; label: string; priceCents: number; categories: readonly Category[] }
export interface Product {
  id: string; slug: string; category: Category; occasions: readonly Occasion[];
  name: string; description: string; image: string; alt: string;
  priceCents: number; complements: readonly ComplementId[];
}
export const { categories, occasions } = catalogue;
export const complements: Record<ComplementId, Complement> = catalogue.complements as Record<ComplementId, Complement>;
export const catalog: readonly Product[] = catalogue.products.map((product) => ({
  ...product,
  slug: product.id,
  alt: `Ilustração de ${product.name}`,
  occasions: [product.occasion],
  complements: Object.values(complements).filter(item => item.categories.includes(product.category)).map(item => item.id),
}));
export const heroSlides = catalogue.galleryIds.flatMap((id) => {
  const product = catalog.find((item) => item.id === id);
  return product ? [{ src: product.image, alt: product.alt }] : [];
});
export const findProductBySlug = (slug: string | undefined) => catalog.find(p => p.slug === slug);
export const findProductById = (id: string) => catalog.find(p => p.id === id);
