const cron = require('node-cron');
const Product = require('../models/Product');
const { checkLowStock, createPredictedStockoutAlert } = require('./alertService');
const { notifyUsersOfProductUpdates } = require('./productUpdateService');

// Enhanced AI-based stock prediction function
const predictStockout = (product) => {
  try {
    if (!product.salesHistory || product.salesHistory.length < 3) {
      return null; // Need at least 3 data points for meaningful prediction
    }

    const now = new Date();
    
    // Get sales data from different time periods for trend analysis
    const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const last14Days = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
    const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    const sales7Days = product.salesHistory.filter(sale => new Date(sale.date) >= last7Days);
    const sales14Days = product.salesHistory.filter(sale => new Date(sale.date) >= last14Days);
    const sales30Days = product.salesHistory.filter(sale => new Date(sale.date) >= last30Days);

    if (sales7Days.length === 0 && sales14Days.length === 0) {
      return null; // No recent sales data
    }

    // Calculate sales rates for different periods
    const calculateSalesRate = (salesData, days) => {
      if (salesData.length === 0) return 0;
      const totalQuantity = salesData.reduce((sum, sale) => sum + sale.quantity, 0);
      return totalQuantity / days;
    };

    const salesRate7Days = calculateSalesRate(sales7Days, 7);
    const salesRate14Days = calculateSalesRate(sales14Days, 14);
    const salesRate30Days = calculateSalesRate(sales30Days, 30);

    // Weighted average with more emphasis on recent data
    let predictedDailySales;
    if (sales7Days.length >= 2) {
      // If we have recent data, use weighted average favoring recent trends
      predictedDailySales = (salesRate7Days * 0.5) + (salesRate14Days * 0.3) + (salesRate30Days * 0.2);
    } else if (sales14Days.length >= 2) {
      // Use 14-day and 30-day data
      predictedDailySales = (salesRate14Days * 0.7) + (salesRate30Days * 0.3);
    } else {
      // Fall back to 30-day average
      predictedDailySales = salesRate30Days;
    }

    // Apply seasonal/trend adjustments
    if (sales7Days.length >= 2 && sales14Days.length >= 2) {
      const recentTrend = salesRate7Days / (salesRate14Days || 1);
      if (recentTrend > 1.2) {
        // Sales are accelerating, adjust prediction
        predictedDailySales *= 1.1;
      } else if (recentTrend < 0.8) {
        // Sales are slowing down, adjust prediction
        predictedDailySales *= 0.9;
      }
    }

    // Add safety buffer for uncertainty
    const uncertaintyBuffer = 1.15; // 15% buffer
    predictedDailySales *= uncertaintyBuffer;

    if (predictedDailySales > 0) {
      const daysUntilStockout = Math.floor(product.stock / predictedDailySales);
      
      // Only predict if stockout is within next 21 days and stock is above 0
      if (daysUntilStockout <= 21 && daysUntilStockout > 0 && product.stock > 0) {
        // Additional validation: don't predict if current stock is very high relative to threshold
        const stockToThresholdRatio = product.stock / product.lowStockThreshold;
        if (stockToThresholdRatio <= 3) { // Only predict if stock is within 3x the threshold
          return daysUntilStockout;
        }
      }
    }

    return null;
  } catch (error) {
    console.error('Error in stock prediction:', error);
    return null;
  }
};

// Monitor stock levels and send alerts
const monitorStock = async () => {
  try {
    console.log('Running stock monitoring...');
    
    const products = await Product.find();
    
    for (const product of products) {
      // Check for low stock/out of stock
      await checkLowStock(product);
      
      // AI prediction for potential stockouts
      const predictedDays = predictStockout(product);
      if (predictedDays !== null) {
        await createPredictedStockoutAlert(product, predictedDays);
      }
    }
    
    console.log('Stock monitoring completed');
  } catch (error) {
    console.error('Error in stock monitoring:', error);
  }
};

// Run stock monitoring every hour
cron.schedule('0 * * * *', monitorStock);

// Run product update notifications daily at 9 AM
cron.schedule('0 9 * * *', notifyUsersOfProductUpdates);

// Run initial check when server starts
setTimeout(monitorStock, 5000); // Wait 5 seconds after server start

// Run initial product update check after 10 seconds
setTimeout(notifyUsersOfProductUpdates, 10000);

console.log('Stock monitoring service started - checking every hour');
console.log('Product update notifications scheduled - daily at 9 AM');

module.exports = { monitorStock, predictStockout };