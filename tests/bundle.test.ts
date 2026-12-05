import test from 'node:test';
import assert from 'node:assert/strict';
import { changeQuantity, initialBundle, linePrice, products, quantity, reviewLines, totals } from '../src/bundle.ts';

const product = (id: string) => products.find(item => item.id === id)!;

import { restoreBundle } from '../src/storage.ts';

test('the starting configuration matches all six review lines and the design total', () => {
  const lines = reviewLines(initialBundle());
  assert.equal(lines.length, 6);
  assert.deepEqual(totals(lines), { price: 18789, compareAt: 23881, savings: 5092, financing: 1919 });
});

test('new colors start at zero and editing one leaves the others in the review', () => {
  const cam = product('cam-v4');
  let bundle = initialBundle();
  assert.equal(quantity(bundle, cam, 'black'), 0);
  bundle = changeQuantity(bundle, cam, 'black', 1);
  bundle = changeQuantity(bundle, cam, 'black', 1);
  assert.deepEqual(reviewLines(bundle).filter(l => l.product === cam).map(l => [l.key, l.count]),
    [['cam-v4/white', 1], ['cam-v4/black', 2]]);
  const withoutWhite = changeQuantity(bundle, cam, 'white', -1);
  assert.equal(quantity(withoutWhite, cam, 'black'), 2);
  assert.ok(!reviewLines(withoutWhite).some(l => l.key === 'cam-v4/white'));
});

test('pairs use the illustrated pack price and an odd camera uses the single price', () => {
  assert.deepEqual(linePrice(product('pan-v3'), 1), { price: 3498, compareAt: 3998 });
  assert.deepEqual(linePrice(product('pan-v3'), 2), { price: 4798, compareAt: 5798 });
  assert.deepEqual(linePrice(product('pan-v3'), 3), { price: 8296, compareAt: 9796 });
});

test('the included hub follows the sensor and has no independent quantity', () => {
  let bundle = initialBundle();
  const hub = product('hub'), sensor = product('motion');
  assert.equal(changeQuantity(bundle, hub, undefined, -1), bundle);
  bundle = changeQuantity(changeQuantity(bundle, sensor, undefined, -1), sensor, undefined, -1);
  assert.equal(quantity(bundle, hub), 0);
  assert.equal(quantity(changeQuantity(bundle, sensor, undefined, 1), hub), 1);
});

test('a saved empty system stays empty and remembers the selected color and closed panels', () => {
  const bundle = { ...initialBundle(), quantities: {}, openStep: null };
  bundle.active['cam-v4'] = 'grey';
  const restored = restoreBundle(JSON.stringify({ ...bundle, version: 1 }));
  assert.deepEqual(restored, bundle);
  assert.equal(totals(reviewLines(restored)).price, 0);
});

test('broken or unsupported saves fall back to the starting bundle', () => {
  for (const raw of ['invalid', 'null', '{"version":2}', null]) assert.deepEqual(restoreBundle(raw), initialBundle());
});

test('restore accepts known variants and valid positive quantities only', () => {
  const restored = restoreBundle(JSON.stringify({ version: 1, quantities: {
    'pan-v3/white': -2, 'cam-v4/pink': 8, unlimited: 5, microsd: 1.5, hub: 4,
  }, active: { 'cam-v4': 'pink' }, openStep: 'missing' }));
  assert.deepEqual(restored.quantities, { unlimited: 1 });
  assert.equal(restored.active['cam-v4'], 'white');
  assert.equal(restored.openStep, 'cameras');
});
