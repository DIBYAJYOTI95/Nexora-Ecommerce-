const { z } = require('zod');

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'must be a valid 24-character MongoDB ID');
const nonEmpty = z.string().trim().min(1, 'is required');
const positiveNumber = z.number().finite().min(0);
const positiveInteger = z.number().finite().int().min(1);
const coercedPositiveNumber = z.preprocess(
  (value) => (value === '' ? Number.NaN : value),
  z.coerce.number().finite().min(0)
);
const coercedPositiveInteger = z.preprocess(
  (value) => (value === '' ? Number.NaN : value),
  z.coerce.number().finite().int().min(1)
);
const coercedNonNegativeInteger = z.preprocess(
  (value) => (value === '' ? Number.NaN : value),
  z.coerce.number().finite().int().min(0)
);

const addressSchema = z.object({
  fullName: nonEmpty,
  phone: nonEmpty,
  street: nonEmpty,
  city: nonEmpty,
  state: nonEmpty,
  postalCode: nonEmpty,
  country: nonEmpty.default('India'),
  isDefault: z.boolean().optional()
}).strict();

const registerSchema = z.object({
  name: nonEmpty,
  email: z.string().trim().email(),
  password: z.string().min(6),
  role: z.enum(['customer', 'admin']).optional()
}).strict();

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1)
}).strict();

const profileSchema = z.object({
  name: nonEmpty.optional(),
  avatar: z.string().trim().url().optional()
}).strict().refine((value) => Object.keys(value).length > 0, 'At least one profile field is required');

const cartAddSchema = z.object({
  productId: objectId,
  quantity: positiveInteger.optional().default(1)
}).strict();

const cartUpdateSchema = z.object({
  quantity: positiveInteger
}).strict();

const couponCodeSchema = z.object({
  code: nonEmpty
}).strict();

const orderItemSchema = z.object({
  product: objectId,
  name: nonEmpty,
  image: z.string().trim().url(),
  price: positiveNumber,
  quantity: positiveInteger
}).strict();

const paymentInfoSchema = z.object({
  id: nonEmpty,
  status: nonEmpty,
  method: nonEmpty
}).strict();

const orderCreateSchema = z.object({
  shippingAddress: addressSchema.omit({ isDefault: true }),
  items: z.array(orderItemSchema).optional(),
  paymentInfo: paymentInfoSchema.optional(),
  subtotal: positiveNumber.optional(),
  discount: positiveNumber.optional(),
  tax: positiveNumber.optional(),
  shippingFee: positiveNumber.optional(),
  totalAmount: positiveNumber.optional()
}).strict();

const orderStatusSchema = z.object({
  status: z.enum([
    'Processing',
    'Confirmed',
    'Packed',
    'Shipped',
    'Out for Delivery',
    'Delivered',
    'Cancelled',
    'Return Requested',
    'Returned'
  ]),
  note: z.string().trim().optional()
}).strict();

const orderReturnSchema = z.object({
  reason: nonEmpty,
  comments: z.string().trim().optional()
}).strict();

const emptyBodySchema = z.object({}).strict();

const reviewCreateSchema = z.object({
  productId: objectId,
  rating: z.number().finite().min(1).max(5),
  comment: nonEmpty
}).strict();

const couponCreateSchema = z.object({
  code: nonEmpty,
  discountType: z.enum(['percentage', 'fixed']).optional(),
  discountValue: positiveNumber,
  minPurchaseAmount: positiveNumber.optional(),
  expiresAt: z.string().datetime({ offset: true }),
  usageLimit: positiveInteger.optional()
}).strict();

const specificationSchema = z.object({
  key: nonEmpty,
  value: nonEmpty
}).strict();

const productFields = {
  name: nonEmpty,
  description: nonEmpty,
  price: coercedPositiveNumber,
  originalPrice: coercedPositiveNumber,
  category: objectId,
  categoryName: nonEmpty,
  brand: nonEmpty,
  images: z.array(z.string().trim().url()).min(1),
  specifications: z.array(specificationSchema).optional(),
  stock: coercedNonNegativeInteger,
  featured: z.boolean().optional(),
  trending: z.boolean().optional(),
  flashDeal: z.boolean().optional()
};

const productCreateSchema = z.object(productFields).strict();
const productUpdateSchema = z.object(productFields)
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, 'At least one product field is required');

module.exports = {
  registerSchema,
  loginSchema,
  profileSchema,
  addressSchema,
  cartAddSchema,
  cartUpdateSchema,
  couponCodeSchema,
  orderCreateSchema,
  orderStatusSchema,
  orderReturnSchema,
  emptyBodySchema,
  reviewCreateSchema,
  couponCreateSchema,
  productCreateSchema,
  productUpdateSchema
};
