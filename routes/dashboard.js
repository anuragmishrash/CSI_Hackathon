const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Order = require('../models/Order');
const Alert = require('../models/Alert');

// Get dashboard statistics
router.get('/stats', async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();
    const lowStockProducts = await Product.countDocuments({ 
      $expr: { $lte: ['$stock', '$lowStockThreshold'] } 
    });
    const pendingOrders = await Order.countDocuments({ status: 'pending' });
    
    // Calculate total revenue
    const orders = await Order.find({ status: { $ne: 'cancelled' } });
    const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);
    
    // Get recent orders
    const recentOrders = await Order.find()
      .populate('items.product', 'name')
      .sort({ createdAt: -1 })
      .limit(5);
    
    res.json({
      totalProducts,
      totalOrders,
      lowStockProducts,
      pendingOrders,
      totalRevenue,
      recentOrders
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get top selling products
router.get('/top-products', async (req, res) => {
  try {
    const topProducts = await Product.find()
      .sort({ totalSold: -1 })
      .limit(10)
      .select('name totalSold price stock');
    
    res.json(topProducts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get sales analytics
router.get('/sales-analytics', async (req, res) => {
  try {
    const { period = '30' } = req.query;
    const days = parseInt(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    const orders = await Order.find({
      createdAt: { $gte: startDate },
      status: { $ne: 'cancelled' }
    });
    
    // Group sales by date
    const salesByDate = {};
    orders.forEach(order => {
      const date = order.createdAt.toISOString().split('T')[0];
      if (!salesByDate[date]) {
        salesByDate[date] = { revenue: 0, orders: 0 };
      }
      salesByDate[date].revenue += order.totalAmount;
      salesByDate[date].orders += 1;
    });
    
    // Convert to array format for charts
    const salesData = Object.keys(salesByDate).map(date => ({
      date,
      revenue: salesByDate[date].revenue,
      orders: salesByDate[date].orders
    })).sort((a, b) => new Date(a.date) - new Date(b.date));
    
    res.json(salesData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get low stock products
router.get('/low-stock', async (req, res) => {
  try {
    const lowStockProducts = await Product.find({
      $expr: { $lte: ['$stock', '$lowStockThreshold'] }
    }).sort({ stock: 1 });
    
    res.json(lowStockProducts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;