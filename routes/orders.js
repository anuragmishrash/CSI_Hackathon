const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const { checkLowStock } = require('../services/alertService');
const { sendOrderConfirmation } = require('../services/emailService');
const { auth } = require('../middleware/auth');

// Get all orders
router.get('/', auth, async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('items.product', 'name sku')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single order
router.get('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items.product', 'name sku price');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create order (public route for customers)
router.post('/', async (req, res) => {
  try {
    const { items, customerName, customerEmail, customerPhone, shippingAddress } = req.body;
    
    // Validate stock availability
    for (let item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(400).json({ message: `Product not found: ${item.product}` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ 
          message: `Insufficient stock for ${product.name}. Available: ${product.stock}, Requested: ${item.quantity}` 
        });
      }
    }
    
    // Calculate total amount
    let totalAmount = 0;
    const orderItems = [];
    
    for (let item of items) {
      const product = await Product.findById(item.product);
      const itemTotal = product.price * item.quantity;
      totalAmount += itemTotal;
      
      orderItems.push({
        product: item.product,
        quantity: item.quantity,
        price: product.price
      });
    }
    
    // Create order
    const order = new Order({
      customerName,
      customerEmail,
      customerPhone,
      items: orderItems,
      totalAmount,
      shippingAddress
    });
    
    const savedOrder = await order.save();
    
    // Update product stock and sales history
    for (let item of items) {
      const product = await Product.findById(item.product);
      product.stock -= item.quantity;
      product.totalSold += item.quantity;
      product.salesHistory.push({
        date: new Date(),
        quantity: item.quantity,
        revenue: product.price * item.quantity
      });
      
      await product.save();
      await checkLowStock(product);
    }
    
    const populatedOrder = await Order.findById(savedOrder._id)
      .populate('items.product', 'name sku');
    
    // Get business information for email (use first admin user or default)
    let businessInfo = {
      businessName: 'Smart Inventory Store',
      businessEmail: process.env.EMAIL_USER,
      businessPhone: '+1-555-0100'
    };
    
    try {
      const adminUser = await User.findOne({ role: 'admin' });
      if (adminUser) {
        businessInfo = {
          businessName: adminUser.businessName,
          businessEmail: adminUser.businessEmail,
          businessPhone: adminUser.businessPhone
        };
      }
    } catch (error) {
      console.log('No admin user found, using default business info');
    }
    
    // Send order confirmation email to customer
    try {
      await sendOrderConfirmation(populatedOrder, businessInfo);
    } catch (error) {
      console.error('Failed to send order confirmation email:', error);
      // Don't fail the order creation if email fails
    }
    
    res.status(201).json(populatedOrder);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update order status
router.patch('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('items.product', 'name sku');
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    res.json(order);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;