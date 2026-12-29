const express = require('express');
const router = express.Router();
const { getCoupons, createCoupon, deleteCoupon } = require('../controllers/couponController');
const { protect, admin } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { couponCreateSchema } = require('../validation/schemas');

router.use(protect, admin);
router.get('/', getCoupons);
router.post('/', validate(couponCreateSchema), createCoupon);
router.delete('/:id', deleteCoupon);

module.exports = router;
