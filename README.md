# 📦 Smart Inventory & Order Management System

A comprehensive MERN stack application designed for small businesses to manage their inventory, track orders, and receive intelligent alerts about stock levels.

## 🚀 Features

### Core Functionality
- **Product Management**: Full CRUD operations for products with stock tracking
- **Order Management**: Create and track orders with automatic stock deduction
- **Real-time Alerts**: Email notifications for low stock and out-of-stock items
- **Sales Dashboard**: Visual analytics with charts and key metrics
- **AI Predictions**: Machine learning-based stock prediction to prevent stockouts

### Key Highlights
- 🔐 **User Authentication** with role-based access control
- 📊 **Interactive Dashboard** with sales trends and top-selling products
- 🤖 **Enhanced AI Predictions** with trend analysis and uncertainty buffers
- 📧 **Automated Email Alerts** for critical stock levels and product updates
- 🛒 **Customer Order Portal** for public order placement
- 📨 **Order Confirmation Emails** sent to customers automatically
- 📬 **Product Update Notifications** sent to users about new products and stock alerts
- 💰 **Indian Currency Support** with prices in Indian Rupees (₹)
- 📱 **Responsive Design** works on desktop and mobile
- ⚡ **Real-time Updates** with automatic stock monitoring

## 🛠️ Technology Stack

### Backend
- **Node.js** with Express.js framework
- **MongoDB** with Mongoose ODM
- **Nodemailer** for email notifications
- **Node-cron** for scheduled tasks
- **JWT** for authentication (ready for future implementation)

### Frontend
- **React.js** with functional components and hooks
- **React Bootstrap** for responsive UI components
- **Chart.js** with React-Chartjs-2 for data visualization
- **Axios** for API communication
- **React Router** for navigation

## 📋 Prerequisites

Before running this application, make sure you have:

- Node.js (v14 or higher)
- npm or yarn package manager
- MongoDB Atlas account (or local MongoDB installation)
- Gmail account for email notifications

## 🔧 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd smart-inventory-management
```

### 2. Install Backend Dependencies
```bash
npm install
```

### 3. Install Frontend Dependencies
```bash
cd client
npm install
cd ..
```

### 4. Environment Configuration
The `.env` file is already configured with the provided credentials:

```env
MONGO_URI=mongodb+srv://lordgameranurag:987654321Anu@cluster0.lfpl7c7.mongodb.net/CSI_Hackathon?retryWrites=true&w=majority
JWT_SECRET=your_jwt_secret_key_here
EMAIL_USER=itslordgamer.m@gmail.com
EMAIL_PASS=bwzc zxln jlsu rnnc
PORT=5000
NODE_ENV=development
```

### 5. Start the Application

#### Development Mode (Recommended)
```bash
# Terminal 1: Start the backend server
npm run dev

# Terminal 2: Start the frontend development server
npm run client
```

#### Production Mode
```bash
# Build the frontend
npm run build

# Start the production server
npm start
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 📱 Usage Guide

### 1. Authentication
- **Login**: Use test credentials (vaibhav.suthar@spsu.ac.in / vaibhav123) or register a new account
- **Registration**: Create a new business account with complete business information
- **Role-based Access**: Admin, Manager, and Staff roles with different permissions

### 2. Dashboard
- View key metrics: total products, orders, revenue, and low stock alerts
- Analyze sales trends with interactive charts
- Monitor recent orders and low stock products

### 2. Products Management
- Add new products with details like name, SKU, price, and stock levels
- Set low stock thresholds for automatic alerts
- Update stock quantities directly from the interface
- Edit or delete existing products

### 3. Orders Management
- Create new orders with customer information and shipping details
- Add multiple products to each order
- Track order status (pending, processing, shipped, delivered, cancelled)
- Automatic stock deduction when orders are placed

### 4. Customer Shop
- **Public Order Portal**: Customers can browse products and place orders without authentication
- **Real-time Stock Display**: Shows current availability and stock levels
- **Shopping Cart**: Add multiple items and adjust quantities
- **Order Confirmation**: Automatic email confirmation sent to customers

### 5. Alerts & Notifications
- View all system alerts in one place
- Three types of alerts:
  - 🔴 **Out of Stock**: When inventory reaches zero
  - ⚠️ **Low Stock**: When inventory falls below threshold
  - 📊 **AI Prediction**: When AI predicts potential stockouts
- Email notifications sent automatically
- Mark alerts as read or delete them

## 🤖 AI Features

### Enhanced Stock Prediction Algorithm
The system uses an advanced multi-period analysis model that:

1. **Multi-Period Analysis**: Reviews 7, 14, and 30-day sales patterns
2. **Weighted Predictions**: Emphasizes recent trends with weighted averages
3. **Trend Detection**: Identifies accelerating or decelerating sales patterns
4. **Uncertainty Buffer**: Adds 15% safety margin for prediction accuracy
5. **Smart Filtering**: Only predicts for products within reasonable stock ratios
6. **Extended Horizon**: Predicts stockouts up to 21 days in advance

### Email Alert System
Automated email notifications are sent for:
- **Stock Alerts**: Products reaching zero stock or falling below threshold
- **AI Predictions**: Potential stockouts based on trend analysis
- **Order Confirmations**: Professional emails sent to customers with order details
- **Product Updates**: Daily notifications to users about new products, low stock, and predictions
- **Business Information**: Includes business contact details in customer emails

## 📊 API Endpoints

### Products
- `GET /api/products` - Get all products
- `POST /api/products` - Create new product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product
- `PATCH /api/products/:id/stock` - Update stock quantity

### Orders
- `GET /api/orders` - Get all orders
- `POST /api/orders` - Create new order
- `PATCH /api/orders/:id/status` - Update order status

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/top-products` - Get top-selling products
- `GET /api/dashboard/sales-analytics` - Get sales data for charts
- `GET /api/dashboard/low-stock` - Get low stock products

### Alerts
- `GET /api/alerts` - Get all alerts
- `PATCH /api/alerts/:id/read` - Mark alert as read
- `DELETE /api/alerts/:id` - Delete alert

## 🔄 Automated Processes

### Stock Monitoring Service
- Runs every hour automatically
- Checks all products for low stock conditions
- Generates AI predictions for potential stockouts
- Sends email alerts when necessary

### Email Service
- Sends formatted HTML emails with product details
- Includes actionable information for restocking
- Tracks email delivery status

## 🎯 Business Impact

This system helps small businesses:

1. **Prevent Lost Sales**: Avoid stockouts through predictive alerts
2. **Optimize Cash Flow**: Reduce overstock situations
3. **Improve Customer Satisfaction**: Ensure product availability
4. **Save Time**: Automate inventory monitoring tasks
5. **Make Data-Driven Decisions**: Use sales analytics for better planning

## 🔮 Future Enhancements

- **User Authentication**: Multi-user support with role-based access
- **Supplier Management**: Track supplier information and lead times
- **Purchase Orders**: Automated reordering based on stock levels
- **Barcode Scanning**: Mobile app integration for easy stock updates
- **Advanced Analytics**: More sophisticated AI models and reporting
- **Integration APIs**: Connect with e-commerce platforms and accounting software

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Verify the MONGO_URI in .env file
   - Check internet connection
   - Ensure MongoDB Atlas cluster is running

2. **Email Notifications Not Working**
   - Verify EMAIL_USER and EMAIL_PASS in .env
   - Check Gmail security settings
   - Ensure "Less secure app access" is enabled or use App Password

3. **Frontend Not Loading**
   - Ensure both backend (port 5000) and frontend (port 3000) are running
   - Check proxy configuration in client/package.json

4. **Charts Not Displaying**
   - Verify Chart.js dependencies are installed
   - Check browser console for JavaScript errors

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📞 Support

For support and questions, please contact:
- Email: itslordgamer.m@gmail.com
- Create an issue in the repository

---

**Built with ❤️ for the CSI Hackathon**

This project demonstrates real-world retail technology challenges similar to those faced by major e-commerce platforms, implemented in a manageable scope perfect for learning and development.