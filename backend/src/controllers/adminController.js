const User = require('../models/User');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Category = require('../models/Category');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get admin dashboard metrics & chart data
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getDashboardStats = asyncHandler(async (req, res) => {
  const totalUsers = await User.countDocuments({ role: 'customer' });
  const totalProducts = await Product.countDocuments();
  const totalOrders = await Order.countDocuments();

  const validOrderMatch = { status: { $nin: ['Cancelled', 'Returned'] } };
  const revenueAggregation = await Order.aggregate([
    { $match: validOrderMatch },
    { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' }, orderCount: { $sum: 1 } } }
  ]);

  const totalRevenue = revenueAggregation.length > 0 ? revenueAggregation[0].totalRevenue : 0;
  const validOrderCount = revenueAggregation.length > 0 ? revenueAggregation[0].orderCount : 0;
  const averageOrderValue = validOrderCount > 0 ? Math.round(totalRevenue / validOrderCount) : 0;

  const now = new Date();
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const monthlyAggregation = await Order.aggregate([
    {
      $match: {
        ...validOrderMatch,
        createdAt: { $gte: sixMonthsAgo }
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' }
        },
        revenue: { $sum: '$totalAmount' },
        orders: { $sum: 1 }
      }
    }
  ]);

  const monthMap = new Map(
    monthlyAggregation.map((entry) => [
      `${entry._id.year}-${entry._id.month}`,
      { revenue: entry.revenue, orders: entry.orders }
    ])
  );
  const monthFormatter = new Intl.DateTimeFormat('en-US', { month: 'short' });
  const monthlyRevenue = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    const values = monthMap.get(`${date.getFullYear()}-${date.getMonth() + 1}`) || {
      revenue: 0,
      orders: 0
    };
    return {
      month: monthFormatter.format(date),
      revenue: values.revenue,
      orders: values.orders
    };
  });

  // Category sales breakdown
  const categorySales = await Product.aggregate([
    { $group: { _id: '$categoryName', count: { $sum: 1 } } },
    { $project: { category: '$_id', count: 1, _id: 0 } }
  ]);

  // Top products
  const topProducts = await Product.find()
    .sort({ rating: -1, reviewCount: -1 })
    .limit(5)
    .select('name price rating reviewCount stock images');

  res.status(200).json(
    new ApiResponse(
      200,
      {
        metrics: {
          totalRevenue,
          totalOrders,
          totalUsers,
          totalProducts,
          averageOrderValue
        },
        monthlyRevenue,
        categorySales,
        topProducts
      },
      'Dashboard stats fetched successfully'
    )
  );
});

// @desc    Get all users (Admin)
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 });
  res.status(200).json(new ApiResponse(200, users, 'Users retrieved successfully'));
});

// @desc    Update user role or active state
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
const updateUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  if (req.body.role) user.role = req.body.role;
  if (req.body.isActive !== undefined) user.isActive = req.body.isActive;

  await user.save();

  res.status(200).json(new ApiResponse(200, user, 'User updated successfully'));
});

module.exports = {
  getDashboardStats,
  getAllUsers,
  updateUserStatus
};
