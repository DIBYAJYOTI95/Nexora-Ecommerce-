const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductDetails,
  getRecommendations,
  createProduct,
  updateProduct,
  deleteProduct
} = require('../controllers/productController');
const { protect, admin } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const {
  productCreateSchema,
  productUpdateSchema
} = require('../validation/schemas');

router.get('/recommendations/user', getRecommendations);
router.get('/', getProducts);
router.get('/:idOrSlug', getProductDetails);
router.post('/', protect, admin, validate(productCreateSchema), createProduct);
router.put('/:id', protect, admin, validate(productUpdateSchema), updateProduct);
router.delete('/:id', protect, admin, deleteProduct);

module.exports = router;
