import { initialBundle, lineKey, MAX_QUANTITY, products, steps, type Bundle } from './bundle.ts';

export const storageKey = 'wyze-bundle.v1';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export function restoreBundle(raw: string | null): Bundle {
  const initial = initialBundle();
  if (!raw) return initial;
  try {
    const saved: unknown = JSON.parse(raw);
    if (!isRecord(saved) || saved.version !== 1 || !isRecord(saved.quantities) || !isRecord(saved.active)) return initial;
    const quantities: Record<string, number> = {};
    for (const product of products) {
      if (product.included) continue;
      for (const variant of product.variants ?? [undefined]) {
        const key = lineKey(product.id, variant?.id);
        const count = saved.quantities[key];
        if (typeof count === 'number' && Number.isSafeInteger(count) && count > 0) {
          quantities[key] = Math.min(count, product.limit ?? MAX_QUANTITY);
        }
      }
      const active = saved.active[product.id];
      if (typeof active === 'string' && product.variants?.some(v => v.id === active)) initial.active[product.id] = active;
    }
    const open = saved.openStep;
    const openStep = open === null || (typeof open === 'string' && steps.some(s => s.id === open)) ? open : initial.openStep;
    return { quantities, active: initial.active, openStep };
  } catch {
    return initial;
  }
}
