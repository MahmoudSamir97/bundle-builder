import data from './data/catalog.json' with { type: 'json' };

export interface Variant { id: string; label: string; chip: string }
export interface Product {
  id: string;
  category: string;
  name: string;
  description: string;
  image: string;
  price: number;
  compareAt?: number;
  badge?: string;
  url?: string;
  variants?: Variant[];
  pair?: { price: number; compareAt: number };
  monthly?: boolean;
  limit?: number;
  requires?: string;
  included?: boolean;
}
export const products: Product[] = data.products;
export const { steps, shipping } = data;
export const money = (cents: number) => (cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
export const lineKey = (id: string, variant?: string) => variant ? `${id}/${variant}` : id;
export const asset = (path: string) => './' + path;
export const productImage = (product: Product, variant?: Variant) =>
  variant && variant.id !== product.variants?.[0].id ? variant.chip : product.image;

export interface Bundle {
  quantities: Record<string, number>;
  active: Record<string, string>;
  openStep: string | null;
}

export function initialBundle(): Bundle {
  return {
    quantities: { ...data.initialQuantities },
    active: Object.fromEntries(products.filter(p => p.variants).map(p => [p.id, p.variants![0].id])),
    openStep: steps[0].id,
  };
}

export const MAX_QUANTITY = 999;
export function quantity(bundle: Bundle, p: Product, variant?: string): number {
  if (p.included) {
    return Number(products.some(item => item.requires === p.id && (bundle.quantities[item.id] ?? 0) > 0));
  }
  return bundle.quantities[lineKey(p.id, variant)] ?? 0;
}

export function changeQuantity(bundle: Bundle, p: Product, variant: string | undefined, delta: 1 | -1): Bundle {
  if (p.included) return bundle;
  const key = lineKey(p.id, variant);
  const next = Math.min(p.limit ?? MAX_QUANTITY, Math.max(0, quantity(bundle, p, variant) + delta));
  const quantities = { ...bundle.quantities };
  if (next) quantities[key] = next;
  else delete quantities[key];
  return { ...bundle, quantities };
}

export function linePrice(product: Product, count: number) {
  // A Pan v3 pair has its own price in the design. An odd unit stays at the single price.
  const pairs = product.pair ? Math.floor(count / 2) : 0;
  const singles = count - pairs * 2;
  return {
    price: singles * product.price + pairs * (product.pair?.price ?? 0),
    compareAt: singles * (product.compareAt ?? product.price) + pairs * (product.pair?.compareAt ?? 0),
  };
}

export function reviewLines(bundle: Bundle) {
  return products.flatMap(product => (product.variants ?? [undefined]).flatMap(variant => {
    const count = quantity(bundle, product, variant?.id);
    return count ? [{ key: lineKey(product.id, variant?.id), product, variant, count, ...linePrice(product, count) }] : [];
  }));
}

export type ReviewLine = ReturnType<typeof reviewLines>[number];

export function totals(lines: ReviewLine[]) {
  const price = lines.reduce((sum, line) => sum + line.price, 0);
  const compareAt = lines.reduce((sum, line) => sum + line.compareAt, 0);
  const financing = Math.round(price * data.financingExample.monthly / data.financingExample.total);
  return { price, compareAt, savings: compareAt - price, financing };
}
