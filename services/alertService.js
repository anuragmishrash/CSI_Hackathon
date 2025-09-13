const Alert = require('../models/Alert');
const { sendLowStockAlert, sendOutOfStockAlert } = require('./emailService');

// Check if product has low stock and create alert
const checkLowStock = async (product) => {
  try {
    // Check if product is out of stock
    if (product.stock === 0) {
      // Check if we already have an out of stock alert for this product
      const existingAlert = await Alert.findOne({
        product: product._id,
        type: 'out_of_stock',
        emailSent: false
      });

      if (!existingAlert) {
        const alert = new Alert({
          product: product._id,
          type: 'out_of_stock',
          message: `${product.name} is out of stock!`
        });

        await alert.save();
        
        // Send email alert
        const emailSent = await sendOutOfStockAlert(product);
        if (emailSent) {
          alert.emailSent = true;
          await alert.save();
        }
      }
    }
    // Check if product has low stock
    else if (product.stock <= product.lowStockThreshold) {
      // Check if we already have a low stock alert for this product
      const existingAlert = await Alert.findOne({
        product: product._id,
        type: 'low_stock',
        emailSent: false
      });

      if (!existingAlert) {
        const alert = new Alert({
          product: product._id,
          type: 'low_stock',
          message: `${product.name} has low stock (${product.stock} remaining)`
        });

        await alert.save();
        
        // Send email alert
        const emailSent = await sendLowStockAlert(product);
        if (emailSent) {
          alert.emailSent = true;
          await alert.save();
        }
      }
    }
  } catch (error) {
    console.error('Error checking low stock:', error);
  }
};

// Create predicted stockout alert
const createPredictedStockoutAlert = async (product, daysUntilStockout) => {
  try {
    // Check if we already have a predicted stockout alert for this product
    const existingAlert = await Alert.findOne({
      product: product._id,
      type: 'predicted_stockout',
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } // Within last 24 hours
    });

    if (!existingAlert) {
      const alert = new Alert({
        product: product._id,
        type: 'predicted_stockout',
        message: `AI predicts ${product.name} may run out in ~${daysUntilStockout} days`
      });

      await alert.save();
      
      // Send email alert
      const { sendPredictedStockoutAlert } = require('./emailService');
      const emailSent = await sendPredictedStockoutAlert(product, daysUntilStockout);
      if (emailSent) {
        alert.emailSent = true;
        await alert.save();
      }
    }
  } catch (error) {
    console.error('Error creating predicted stockout alert:', error);
  }
};

module.exports = {
  checkLowStock,
  createPredictedStockoutAlert
};