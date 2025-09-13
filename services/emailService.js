const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Send low stock alert email
const sendLowStockAlert = async (product) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER, // Send to admin email
      subject: `🚨 Low Stock Alert: ${product.name}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #e74c3c;">⚠️ Low Stock Alert</h2>
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #2c3e50; margin-top: 0;">Product Details:</h3>
            <p><strong>Product Name:</strong> ${product.name}</p>
            <p><strong>SKU:</strong> ${product.sku}</p>
            <p><strong>Current Stock:</strong> <span style="color: #e74c3c; font-weight: bold;">${product.stock}</span></p>
            <p><strong>Low Stock Threshold:</strong> ${product.lowStockThreshold}</p>
            <p><strong>Category:</strong> ${product.category}</p>
          </div>
          <div style="background-color: #fff3cd; padding: 15px; border-radius: 8px; border-left: 4px solid #ffc107;">
            <p style="margin: 0; color: #856404;">
              <strong>Action Required:</strong> Please restock this item to avoid stockouts and potential lost sales.
            </p>
          </div>
          <p style="margin-top: 20px; color: #6c757d; font-size: 14px;">
            This is an automated alert from your Smart Inventory Management System.
          </p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Low stock alert email sent for product: ${product.name}`);
    return true;
  } catch (error) {
    console.error('Error sending low stock alert email:', error);
    return false;
  }
};

// Send out of stock alert email
const sendOutOfStockAlert = async (product) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER,
      subject: `🔴 OUT OF STOCK: ${product.name}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #dc3545;">🔴 OUT OF STOCK ALERT</h2>
          <div style="background-color: #f8d7da; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #f5c6cb;">
            <h3 style="color: #721c24; margin-top: 0;">Product Details:</h3>
            <p><strong>Product Name:</strong> ${product.name}</p>
            <p><strong>SKU:</strong> ${product.sku}</p>
            <p><strong>Current Stock:</strong> <span style="color: #dc3545; font-weight: bold;">0</span></p>
            <p><strong>Category:</strong> ${product.category}</p>
          </div>
          <div style="background-color: #f8d7da; padding: 15px; border-radius: 8px; border-left: 4px solid #dc3545;">
            <p style="margin: 0; color: #721c24;">
              <strong>URGENT:</strong> This product is completely out of stock! Immediate restocking required to prevent lost sales.
            </p>
          </div>
          <p style="margin-top: 20px; color: #6c757d; font-size: 14px;">
            This is an automated alert from your Smart Inventory Management System.
          </p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Out of stock alert email sent for product: ${product.name}`);
    return true;
  } catch (error) {
    console.error('Error sending out of stock alert email:', error);
    return false;
  }
};

// Send predicted stockout alert
const sendPredictedStockoutAlert = async (product, daysUntilStockout) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER,
      subject: `📊 AI Prediction: ${product.name} may run out soon`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #fd7e14;">📊 AI Stock Prediction Alert</h2>
          <div style="background-color: #fff3cd; padding: 20px; border-radius: 8px; margin: 20px 0; border: 1px solid #ffeaa7;">
            <h3 style="color: #856404; margin-top: 0;">Prediction Details:</h3>
            <p><strong>Product Name:</strong> ${product.name}</p>
            <p><strong>SKU:</strong> ${product.sku}</p>
            <p><strong>Current Stock:</strong> ${product.stock}</p>
            <p><strong>Predicted Stockout:</strong> <span style="color: #fd7e14; font-weight: bold;">~${daysUntilStockout} days</span></p>
            <p><strong>Category:</strong> ${product.category}</p>
          </div>
          <div style="background-color: #d1ecf1; padding: 15px; border-radius: 8px; border-left: 4px solid #17a2b8;">
            <p style="margin: 0; color: #0c5460;">
              <strong>AI Recommendation:</strong> Based on sales trends, this product may run out in approximately ${daysUntilStockout} days. Consider restocking soon.
            </p>
          </div>
          <p style="margin-top: 20px; color: #6c757d; font-size: 14px;">
            This prediction is generated by AI analysis of your sales patterns and trends.
          </p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Predicted stockout alert email sent for product: ${product.name}`);
    return true;
  } catch (error) {
    console.error('Error sending predicted stockout alert email:', error);
    return false;
  }
};

// Send order confirmation email to customer
const sendOrderConfirmation = async (order, businessInfo) => {
  try {
    const itemsList = order.items.map(item => 
      `<tr>
        <td style="padding: 8px; border-bottom: 1px solid #eee;">${item.product.name}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">₹${item.price.toFixed(2)}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee; text-align: right;">₹${(item.price * item.quantity).toFixed(2)}</td>
      </tr>`
    ).join('');

    const mailOptions = {
      from: businessInfo.businessEmail || process.env.EMAIL_USER,
      to: order.customerEmail,
      subject: `Order Confirmation - ${order.orderNumber}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background-color: #f8f9fa; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
            <h1 style="color: #2c3e50; margin: 0;">Order Confirmation</h1>
            <p style="color: #6c757d; margin: 5px 0 0 0;">Thank you for your order!</p>
          </div>
          
          <div style="padding: 20px; border: 1px solid #dee2e6; border-top: none;">
            <div style="background-color: #d4edda; padding: 15px; border-radius: 8px; margin-bottom: 20px; border-left: 4px solid #28a745;">
              <p style="margin: 0; color: #155724;">
                <strong>✅ Order Confirmed!</strong> Your order has been received and is being processed.
              </p>
            </div>

            <h3 style="color: #2c3e50; border-bottom: 2px solid #007bff; padding-bottom: 10px;">Order Details</h3>
            <div style="margin-bottom: 20px;">
              <p><strong>Order Number:</strong> ${order.orderNumber}</p>
              <p><strong>Order Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
              <p><strong>Status:</strong> <span style="background-color: #ffc107; padding: 2px 8px; border-radius: 4px; color: #000;">${order.status}</span></p>
            </div>

            <h3 style="color: #2c3e50; border-bottom: 2px solid #007bff; padding-bottom: 10px;">Items Ordered</h3>
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
              <thead>
                <tr style="background-color: #f8f9fa;">
                  <th style="padding: 12px 8px; text-align: left; border-bottom: 2px solid #dee2e6;">Product</th>
                  <th style="padding: 12px 8px; text-align: center; border-bottom: 2px solid #dee2e6;">Qty</th>
                  <th style="padding: 12px 8px; text-align: right; border-bottom: 2px solid #dee2e6;">Price</th>
                  <th style="padding: 12px 8px; text-align: right; border-bottom: 2px solid #dee2e6;">Total</th>
                </tr>
              </thead>
              <tbody>
                ${itemsList}
              </tbody>
              <tfoot>
                <tr style="background-color: #f8f9fa; font-weight: bold;">
                  <td colspan="3" style="padding: 12px 8px; text-align: right; border-top: 2px solid #007bff;">Total Amount:</td>
                  <td style="padding: 12px 8px; text-align: right; border-top: 2px solid #007bff; color: #007bff;">₹${order.totalAmount.toFixed(2)}</td>
                </tr>
              </tfoot>
            </table>

            <h3 style="color: #2c3e50; border-bottom: 2px solid #007bff; padding-bottom: 10px;">Shipping Address</h3>
            <div style="background-color: #f8f9fa; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
              <p style="margin: 0;"><strong>${order.customerName}</strong></p>
              <p style="margin: 5px 0 0 0;">${order.shippingAddress.street}</p>
              <p style="margin: 5px 0 0 0;">${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zipCode}</p>
              <p style="margin: 5px 0 0 0;">${order.shippingAddress.country}</p>
            </div>

            <h3 style="color: #2c3e50; border-bottom: 2px solid #007bff; padding-bottom: 10px;">Business Information</h3>
            <div style="background-color: #f8f9fa; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
              <p style="margin: 0;"><strong>${businessInfo.businessName}</strong></p>
              <p style="margin: 5px 0 0 0;">📧 ${businessInfo.businessEmail}</p>
              <p style="margin: 5px 0 0 0;">📞 ${businessInfo.businessPhone}</p>
            </div>

            <div style="background-color: #d1ecf1; padding: 15px; border-radius: 8px; border-left: 4px solid #17a2b8;">
              <p style="margin: 0; color: #0c5460;">
                <strong>What's Next?</strong> We'll send you another email when your order ships with tracking information.
              </p>
            </div>
          </div>
          
          <div style="background-color: #6c757d; color: white; padding: 15px; text-align: center; border-radius: 0 0 8px 8px;">
            <p style="margin: 0; font-size: 14px;">
              Thank you for choosing ${businessInfo.businessName}!
            </p>
          </div>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Order confirmation email sent to: ${order.customerEmail}`);
    return true;
  } catch (error) {
    console.error('Error sending order confirmation email:', error);
    return false;
  }
};

// Send product updates email to users
const sendProductUpdatesEmail = async (userEmail, newProducts, lowStockProducts, predictedStockouts) => {
  try {
    let emailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background-color: #007bff; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0;">📦 Product Updates</h1>
          <p style="margin: 5px 0 0 0;">Stay informed about your inventory</p>
        </div>
        
        <div style="padding: 20px; border: 1px solid #dee2e6; border-top: none;">
    `;

    // New Products Section
    if (newProducts && newProducts.length > 0) {
      emailContent += `
        <h3 style="color: #28a745; border-bottom: 2px solid #28a745; padding-bottom: 10px;">
          🆕 New Products Added
        </h3>
        <div style="margin-bottom: 30px;">
      `;
      
      newProducts.forEach(product => {
        emailContent += `
          <div style="background-color: #d4edda; padding: 15px; border-radius: 8px; margin-bottom: 10px; border-left: 4px solid #28a745;">
            <h4 style="margin: 0 0 5px 0; color: #155724;">${product.name}</h4>
            <p style="margin: 0; color: #155724;"><strong>Price:</strong> ₹${product.price.toFixed(2)}</p>
            <p style="margin: 5px 0 0 0; color: #155724;"><strong>Stock:</strong> ${product.stock} units</p>
            <p style="margin: 5px 0 0 0; color: #6c757d; font-size: 14px;">${product.description}</p>
          </div>
        `;
      });
      
      emailContent += `</div>`;
    }

    // Low Stock Products Section
    if (lowStockProducts && lowStockProducts.length > 0) {
      emailContent += `
        <h3 style="color: #ffc107; border-bottom: 2px solid #ffc107; padding-bottom: 10px;">
          ⚠️ Low Stock Alert
        </h3>
        <div style="margin-bottom: 30px;">
      `;
      
      lowStockProducts.forEach(product => {
        emailContent += `
          <div style="background-color: #fff3cd; padding: 15px; border-radius: 8px; margin-bottom: 10px; border-left: 4px solid #ffc107;">
            <h4 style="margin: 0 0 5px 0; color: #856404;">${product.name}</h4>
            <p style="margin: 0; color: #856404;"><strong>Current Stock:</strong> ${product.stock} units</p>
            <p style="margin: 5px 0 0 0; color: #856404;"><strong>Threshold:</strong> ${product.lowStockThreshold} units</p>
            <p style="margin: 5px 0 0 0; color: #856404;"><strong>Price:</strong> ₹${product.price.toFixed(2)}</p>
          </div>
        `;
      });
      
      emailContent += `</div>`;
    }

    // Predicted Stockouts Section
    if (predictedStockouts && predictedStockouts.length > 0) {
      emailContent += `
        <h3 style="color: #17a2b8; border-bottom: 2px solid #17a2b8; padding-bottom: 10px;">
          📊 AI Stock Predictions
        </h3>
        <div style="margin-bottom: 30px;">
      `;
      
      predictedStockouts.forEach(item => {
        emailContent += `
          <div style="background-color: #d1ecf1; padding: 15px; border-radius: 8px; margin-bottom: 10px; border-left: 4px solid #17a2b8;">
            <h4 style="margin: 0 0 5px 0; color: #0c5460;">${item.product.name}</h4>
            <p style="margin: 0; color: #0c5460;"><strong>Predicted Stockout:</strong> ~${item.daysUntilStockout} days</p>
            <p style="margin: 5px 0 0 0; color: #0c5460;"><strong>Current Stock:</strong> ${item.product.stock} units</p>
            <p style="margin: 5px 0 0 0; color: #0c5460;"><strong>Price:</strong> ₹${item.product.price.toFixed(2)}</p>
          </div>
        `;
      });
      
      emailContent += `</div>`;
    }

    emailContent += `
          <div style="background-color: #f8f9fa; padding: 15px; border-radius: 8px; text-align: center;">
            <p style="margin: 0; color: #6c757d; font-size: 14px;">
              This is an automated update from your Smart Inventory Management System.
            </p>
          </div>
        </div>
        
        <div style="background-color: #6c757d; color: white; padding: 15px; text-align: center; border-radius: 0 0 8px 8px;">
          <p style="margin: 0; font-size: 14px;">
            Smart Inventory Management System
          </p>
        </div>
      </div>
    `;

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: userEmail,
      subject: '📦 Product Updates - Smart Inventory System',
      html: emailContent
    };

    await transporter.sendMail(mailOptions);
    console.log(`Product updates email sent to: ${userEmail}`);
    return true;
  } catch (error) {
    console.error('Error sending product updates email:', error);
    return false;
  }
};

module.exports = {
  sendLowStockAlert,
  sendOutOfStockAlert,
  sendPredictedStockoutAlert,
  sendOrderConfirmation,
  sendProductUpdatesEmail
};