const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'api-test-secret';

const app = require('../src/app');
const User = require('../src/models/User');
const Category = require('../src/models/Category');
const Product = require('../src/models/Product');
const Coupon = require('../src/models/Coupon');

let mongoServer;
let customerToken;
let adminToken;
let productId;
let orderId;

test.before(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());

  const category = await Category.create({
    name: 'Test Electronics',
    slug: 'test-electronics',
    description: 'API test category'
  });

  const product = await Product.create({
    name: 'Paren ( Test Product',
    slug: 'paren-test-product',
    description: 'A product used for API tests',
    price: 1000,
    originalPrice: 1200,
    category: category._id,
    categoryName: category.name,
    brand: 'Nexora Test',
    images: ['https://example.com/product.jpg'],
    stock: 10
  });
  productId = product._id.toString();

  await Coupon.create({
    code: 'SAVE10',
    discountType: 'percentage',
    discountValue: 10,
    minPurchaseAmount: 0,
    expiresAt: new Date(Date.now() + 86400000),
    usageLimit: 100
  });

  await User.create({
    name: 'Test Admin',
    email: 'admin@example.com',
    password: 'password123',
    role: 'admin'
  });
});

test.after(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

test('registers and logs in a customer', async () => {
  const register = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Test Customer', email: 'customer@example.com', password: 'password123', role: 'customer' });
  assert.strictEqual(register.status, 201);
  assert.strictEqual(register.body.data.user.email, 'customer@example.com');
  assert.strictEqual(register.body.data.user.role, 'customer');

  const login = await request(app)
    .post('/api/auth/login')
    .send({ email: 'customer@example.com', password: 'password123' });
  assert.strictEqual(login.status, 200);
  customerToken = login.body.data.token;
  assert.ok(customerToken);

  const adminLogin = await request(app)
    .post('/api/auth/login')
    .send({ email: 'admin@example.com', password: 'password123' });
  assert.strictEqual(adminLogin.status, 200);
  adminToken = adminLogin.body.data.token;
  assert.ok(adminToken);
});

test('blocks customer admin access and allows admin dashboard access', async () => {
  const customerResponse = await request(app)
    .get('/api/admin/dashboard')
    .set('Authorization', `Bearer ${customerToken}`);
  assert.strictEqual(customerResponse.status, 403);

  const adminResponse = await request(app)
    .get('/api/admin/dashboard')
    .set('Authorization', `Bearer ${adminToken}`);
  assert.strictEqual(adminResponse.status, 200);
});

test('rejects cart quantity above available stock', async () => {
  const response = await request(app)
    .post('/api/cart')
    .set('Authorization', `Bearer ${customerToken}`)
    .send({ productId, quantity: 11 });
  assert.strictEqual(response.status, 400);
  assert.match(response.body.message, /insufficient stock/i);
});

test('adds to cart, applies coupon, creates order, and restores stock on cancellation', async () => {
  const addResponse = await request(app)
    .post('/api/cart')
    .set('Authorization', `Bearer ${customerToken}`)
    .send({ productId, quantity: 2 });
  assert.strictEqual(addResponse.status, 200);

  const couponResponse = await request(app)
    .post('/api/cart/apply-coupon')
    .set('Authorization', `Bearer ${customerToken}`)
    .send({ code: 'SAVE10' });
  assert.strictEqual(couponResponse.status, 200);
  assert.strictEqual(couponResponse.body.data.cart.coupon.code, 'SAVE10');

  const orderResponse = await request(app)
    .post('/api/orders')
    .set('Authorization', `Bearer ${customerToken}`)
    .send({
      shippingAddress: {
        fullName: 'Test Customer',
        phone: '9999999999',
        street: '1 Test Street',
        city: 'Test City',
        state: 'Test State',
        postalCode: '123456',
        country: 'India'
      }
    });
  assert.strictEqual(orderResponse.status, 201);
  orderId = orderResponse.body.data._id;
  assert.ok(orderId);

  const stockAfterOrder = await Product.findById(productId).select('stock');
  assert.strictEqual(stockAfterOrder.stock, 8);

  const cancelResponse = await request(app)
    .put(`/api/orders/${orderId}/cancel`)
    .set('Authorization', `Bearer ${customerToken}`);
  assert.strictEqual(cancelResponse.status, 200);

  const stockAfterCancel = await Product.findById(productId).select('stock');
  assert.strictEqual(stockAfterCancel.stock, 10);
});

test('searches for a literal opening parenthesis', async () => {
  const response = await request(app)
    .get('/api/products')
    .query({ search: '(' });
  assert.strictEqual(response.status, 200);
  assert.ok(response.body.data.products.some((product) => product.name.includes('(')));
});
