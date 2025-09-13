const User = require('../models/User');
const Product = require('../models/Product');
const { sendProductUpdatesEmail } = require('./emailService');

// Track new products and send notifications
const notifyUsersOfProductUpdates = async () => {
  try {
    console.log('Checking for product updates to notify users...');
    
    // Get all active users
    const users = await User.find({ isActive: true });
    
    if (users.length === 0) {
      console.log('No active users found for notifications');
      return;
    }

    // Get products added in the last 24 hours
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    const newProducts = await Product.find({
      createdAt: { $gte: yesterday }
    });

    // Get low stock products
    const lowStockProducts = await Product.find({
      $expr: { $lte: ['$stock', '$lowStockThreshold'] },
      stock: { $gt: 0 } // Exclude out of stock items
    });

    // Get products that might run out soon (basic prediction)
    const potentialStockouts = await Product.find({
      stock: { $gt: 0, $lte: 50 }, // Products with low but not zero stock
      totalSold: { $gt: 0 } // Products that have sales history
    });

    // Simple prediction for email notification
    const predictedStockouts = potentialStockouts.map(product => {
      if (product.totalSold > 0 && product.salesHistory && product.salesHistory.length > 0) {
        // Simple calculation: if current sales rate continues
        const recentSales = product.salesHistory.slice(-5); // Last 5 sales
        if (recentSales.length > 0) {
          const avgQuantityPerSale = recentSales.reduce((sum, sale) => sum + sale.quantity, 0) / recentSales.length;
          const estimatedDaysUntilStockout = Math.floor(product.stock / (avgQuantityPerSale * 0.5)); // Assuming 0.5 sales per day
          
          if (estimatedDaysUntilStockout <= 14 && estimatedDaysUntilStockout > 0) {
            return {
              product,
              daysUntilStockout: estimatedDaysUntilStockout
            };
          }
        }
      }
      return null;
    }).filter(item => item !== null);

    // Send notifications to users if there are updates
    if (newProducts.length > 0 || lowStockProducts.length > 0 || predictedStockouts.length > 0) {
      console.log(`Sending product updates to ${users.length} users:`);
      console.log(`- New products: ${newProducts.length}`);
      console.log(`- Low stock products: ${lowStockProducts.length}`);
      console.log(`- Predicted stockouts: ${predictedStockouts.length}`);

      for (const user of users) {
        try {
          await sendProductUpdatesEmail(
            user.email,
            newProducts,
            lowStockProducts,
            predictedStockouts
          );
        } catch (error) {
          console.error(`Failed to send product updates to ${user.email}:`, error);
        }
      }
    } else {
      console.log('No significant product updates to notify users about');
    }

  } catch (error) {
    console.error('Error in product update notification service:', error);
  }
};

module.exports = {
  notifyUsersOfProductUpdates
};