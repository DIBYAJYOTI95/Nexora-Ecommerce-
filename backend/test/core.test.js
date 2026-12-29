const test = require('node:test');
const assert = require('node:assert');
const { priceCart } = require('../src/utils/pricing');
const Order = require('../src/models/Order');
const ApiError = require('../src/utils/apiError');

test('adds tax and shipping to small carts', () => {
  assert.strictEqual(priceCart([{ price: 1000, quantity: 1 }]).totalAmount, 1330);
});
test('applies a percentage coupon before tax', () => {
  const t = priceCart([{ price: 2000, quantity: 1 }], { code: 'X', discountPercent: 10 });
  assert.deepStrictEqual([t.discount, t.tax, t.shippingFee, t.totalAmount], [200, 324, 0, 2124]);
});
test('blocks skipped order states', () => {
  const order = new Order({ status: 'Processing' });
  assert.ok(order.canTransitionTo('Confirmed'));
  assert.ok(!order.canTransitionTo('Delivered'));
});

test('preserves the custom API error name', () => {
  const error = new ApiError(404, 'Not found');
  assert.strictEqual(error.name, 'ApiError');
});
