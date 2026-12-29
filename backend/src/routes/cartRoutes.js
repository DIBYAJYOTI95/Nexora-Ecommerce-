const express = require('express');
const router = express.Router();
const {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  applyCoupon
} = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const {
  cartAddSchema,
  cartUpdateSchema,
  couponCodeSchema
} = require('../validation/schemas');

router.use(protect);
router.get('/', getCart);
router.post('/', validate(cartAddSchema), addToCart);
router.post('/apply-coupon', validate(couponCodeSchema), applyCoupon);
router.put('/:productId', validate(cartUpdateSchema), updateCartItem);
router.delete('/:productId', removeCartItem);

module.exports = router;
