const Order = require('../models/Order');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Coupon = require('../models/Coupon');
const { priceCart } = require('../utils/pricing');
const Notification = require('../models/Notification');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const createOrder = asyncHandler(async (req, res) => {
  // Items and prices come from the database, never from the request body
  const { shippingAddress } = req.body;

  if (!shippingAddress || !shippingAddress.street || !shippingAddress.city) {
    throw new ApiError(400, 'Complete shipping address is required.');
  }

  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  if (!cart || cart.items.length === 0) {
    throw new ApiError(400, 'Your cart is empty.');
  }

  const items = cart.items.map(({ product, quantity }) => {
    if (!product) throw new ApiError(400, 'A product in your cart no longer exists.');
    if (!Number.isInteger(quantity) || quantity < 1) throw new ApiError(400, 'Invalid quantity.');
    return { product: product._id, name: product.name, image: product.images[0], price: product.price, quantity };
  });

  let coupon = null;
  if (cart.coupon && cart.coupon.code) {
    coupon = await Coupon.findOne({ code: cart.coupon.code, isActive: true });
    const subtotal = priceCart(items).subtotal;
    if (!coupon || coupon.expiresAt < new Date() || subtotal < coupon.minPurchaseAmount || coupon.usedCount >= coupon.usageLimit) {
      throw new ApiError(400, 'This coupon can no longer be used. Remove it and try again.');
    }
  }
  const totals = priceCart(items, cart.coupon);
  const { totalAmount } = totals;

  // Atomic check-and-decrement; undo earlier items if a later step fails
  const reserved = [];
  let order;
  try {
    for (const item of items) {
      const result = await Product.updateOne(
        { _id: item.product, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } }
      );
      if (result.modifiedCount !== 1) throw new ApiError(400, `Not enough stock for '${item.name}'.`);
      reserved.push(item);
    }

    order = await Order.create({
      user: req.user._id,
      items,
      shippingAddress,
      paymentInfo: { id: 'DEMO-' + Date.now(), status: 'Paid', method: 'Demo payment' },
      ...totals,
      status: 'Processing',
      statusHistory: [{ status: 'Processing', note: 'Order placed with demo payment.' }]
    });
  } catch (error) {
    for (const item of reserved) {
      await Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } });
    }
    throw error;
  }
  if (coupon) await Coupon.updateOne({ _id: coupon._id }, { $inc: { usedCount: 1 } });

  // 3. Clear User Cart
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [], coupon: null });

  // 4. Create Notification
  await Notification.create({
    user: req.user._id,
    title: 'Order Placed Successfully! 🎉',
    message: `Your order #${order.orderId} of ₹${totalAmount.toLocaleString('en-IN')} has been confirmed.`,
    type: 'order',
    link: `/orders/${order._id}`
  });

  res.status(201).json(new ApiResponse(201, order, 'Order created successfully'));
});

// @desc    Get logged in user orders
// @route   GET /api/orders
// @access  Private
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json(new ApiResponse(200, orders, 'User orders fetched successfully'));
});

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  // Ensure user owns order or is admin
  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError(403, 'Unauthorized to view this order');
  }

  res.status(200).json(new ApiResponse(200, order, 'Order details fetched successfully'));
});

// @desc    Update order status (Admin - State Machine Enforced)
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const order = await Order.findById(req.params.id);

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  // Validate state machine transition
  if (!order.canTransitionTo(status)) {
    throw new ApiError(
      400,
      `Invalid order status transition from '${order.status}' to '${status}'.`
    );
  }

  order.status = status;
  order.statusHistory.push({
    status,
    timestamp: new Date(),
    note: note || `Order status updated to ${status}`
  });

  if (status === 'Returned') {
    order.returnInfo = order.returnInfo || {};
    order.returnInfo.refundStatus = 'Approved';
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
    }
  }

  await order.save();

  // Send Notification to user
  await Notification.create({
    user: order.user,
    title: `Order Status Update: ${status}`,
    message: `Your order #${order.orderId} is now ${status}.`,
    type: 'order',
    link: `/orders/${order._id}`
  });

  res.status(200).json(new ApiResponse(200, order, `Order status updated to ${status}`));
});

// @desc    Request Return for Delivered Order
// @route   PUT /api/orders/:id/return
// @access  Private
const requestReturn = asyncHandler(async (req, res) => {
  const { reason, comments } = req.body;
  const order = await Order.findById(req.params.id);

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError(403, 'Unauthorized to request return for this order');
  }

  if (order.status !== 'Delivered') {
    throw new ApiError(400, `Return can only be requested for orders with 'Delivered' status.`);
  }

  if (!reason) {
    throw new ApiError(400, 'Please select a reason for returning the item.');
  }

  order.status = 'Return Requested';
  order.returnInfo = {
    reason,
    comments: comments || '',
    requestedAt: new Date(),
    refundStatus: 'Pending'
  };
  order.statusHistory.push({
    status: 'Return Requested',
    timestamp: new Date(),
    note: `Return requested by customer. Reason: ${reason}`
  });

  await order.save();

  // Send Notification to user
  await Notification.create({
    user: order.user,
    title: 'Return Request Submitted',
    message: `Your return request for order #${order.orderId} has been received and is being processed.`,
    type: 'order',
    link: `/orders/${order._id}`
  });

  res.status(200).json(new ApiResponse(200, order, 'Return request submitted successfully.'));
});

// @desc    Cancel Order
// @route   PUT /api/orders/:id/cancel
// @access  Private
const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError(403, 'Unauthorized to cancel this order');
  }

  if (['Shipped', 'Out for Delivery', 'Delivered', 'Return Requested', 'Returned', 'Cancelled'].includes(order.status)) {
    throw new ApiError(400, `Cannot cancel order in state '${order.status}'`);
  }

  order.status = 'Cancelled';
  order.statusHistory.push({
    status: 'Cancelled',
    timestamp: new Date(),
    note: 'Order cancelled by user.'
  });

  await order.save();

  // Restore inventory stock
  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
  }

  res.status(200).json(new ApiResponse(200, order, 'Order cancelled successfully and stock restored'));
});

// @desc    Get all orders (Admin)
// @route   GET /api/orders/admin/all
// @access  Private/Admin
const getAllOrdersAdmin = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 15;
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.status) {
    filter.status = req.query.status;
  }

  const total = await Order.countDocuments(filter);
  const orders = await Order.find(filter)
    .populate('user', 'name email')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  res.status(200).json(
    new ApiResponse(
      200,
      {
        orders,
        pagination: { total, page, limit, pages: Math.ceil(total / limit) }
      },
      'All orders retrieved for admin'
    )
  );
});

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
  requestReturn,
  getAllOrdersAdmin
};
