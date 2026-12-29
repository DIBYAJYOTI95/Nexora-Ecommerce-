const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
  requestReturn,
  getAllOrdersAdmin
} = require('../controllers/orderController');
const { protect, admin } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const {
  orderCreateSchema,
  orderStatusSchema,
  orderReturnSchema,
  emptyBodySchema
} = require('../validation/schemas');

router.use(protect);
router.post('/', validate(orderCreateSchema), createOrder);
router.get('/', getMyOrders);
router.get('/admin/all', admin, getAllOrdersAdmin);
router.get('/:id', getOrderById);
router.put('/:id/status', admin, validate(orderStatusSchema), updateOrderStatus);
router.put('/:id/cancel', validate(emptyBodySchema), cancelOrder);
router.put('/:id/return', validate(orderReturnSchema), requestReturn);

module.exports = router;
