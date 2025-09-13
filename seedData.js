const mongoose = require('mongoose');
const Product = require('./models/Product');
const Order = require('./models/Order');
const User = require('./models/User');
require('dotenv').config();

// Sample products data
const sampleProducts = [
  {
    name: "Wireless Bluetooth Headphones",
    description: "High-quality wireless headphones with noise cancellation",
    price: 8299.00,
    stock: 25,
    lowStockThreshold: 5,
    category: "Electronics",
    sku: "WBH-001",
    totalSold: 15
  },
  {
    name: "Smartphone Case",
    description: "Protective case for smartphones with shock absorption",
    price: 1659.00,
    stock: 3,
    lowStockThreshold: 10,
    category: "Accessories",
    sku: "SPC-002",
    totalSold: 47
  },
  {
    name: "USB-C Charging Cable",
    description: "Fast charging USB-C cable, 6 feet long",
    price: 1079.00,
    stock: 0,
    lowStockThreshold: 15,
    category: "Accessories",
    sku: "UCC-003",
    totalSold: 89
  },
  {
    name: "Wireless Mouse",
    description: "Ergonomic wireless mouse with precision tracking",
    price: 2489.00,
    stock: 18,
    lowStockThreshold: 8,
    category: "Electronics",
    sku: "WM-004",
    totalSold: 23
  },
  {
    name: "Laptop Stand",
    description: "Adjustable aluminum laptop stand for better ergonomics",
    price: 4149.00,
    stock: 12,
    lowStockThreshold: 5,
    category: "Accessories",
    sku: "LS-005",
    totalSold: 31
  },
  {
    name: "Portable Power Bank",
    description: "10000mAh portable charger with fast charging",
    price: 2904.00,
    stock: 2,
    lowStockThreshold: 8,
    category: "Electronics",
    sku: "PPB-006",
    totalSold: 56
  },
  {
    name: "Bluetooth Speaker",
    description: "Waterproof portable Bluetooth speaker",
    price: 6639.00,
    stock: 8,
    lowStockThreshold: 5,
    category: "Electronics",
    sku: "BS-007",
    totalSold: 19
  },
  {
    name: "Screen Protector",
    description: "Tempered glass screen protector for smartphones",
    price: 829.00,
    stock: 45,
    lowStockThreshold: 20,
    category: "Accessories",
    sku: "SP-008",
    totalSold: 78
  }
];

// Function to generate sales history
const generateSalesHistory = (totalSold, daysBack = 30) => {
  const salesHistory = [];
  const today = new Date();
  
  // Distribute sales over the last 30 days
  for (let i = 0; i < Math.min(totalSold, daysBack); i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - Math.floor(Math.random() * daysBack));
    
    const quantity = Math.floor(Math.random() * 3) + 1; // 1-3 items per sale
    const product = sampleProducts[Math.floor(Math.random() * sampleProducts.length)];
    
    salesHistory.push({
      date: date,
      quantity: quantity,
      revenue: product.price * quantity
    });
  }
  
  return salesHistory;
};

// Sample orders data
const sampleOrders = [
  {
    customerName: "John Doe",
    customerEmail: "john.doe@email.com",
    customerPhone: "+1-555-0123",
    status: "delivered",
    shippingAddress: {
      street: "123 Main St",
      city: "New York",
      state: "NY",
      zipCode: "10001",
      country: "USA"
    }
  },
  {
    customerName: "Jane Smith",
    customerEmail: "jane.smith@email.com",
    customerPhone: "+1-555-0124",
    status: "shipped",
    shippingAddress: {
      street: "456 Oak Ave",
      city: "Los Angeles",
      state: "CA",
      zipCode: "90210",
      country: "USA"
    }
  },
  {
    customerName: "Mike Johnson",
    customerEmail: "mike.johnson@email.com",
    customerPhone: "+1-555-0125",
    status: "processing",
    shippingAddress: {
      street: "789 Pine Rd",
      city: "Chicago",
      state: "IL",
      zipCode: "60601",
      country: "USA"
    }
  }
];

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Product.deleteMany({});
    await Order.deleteMany({});
    await User.deleteMany({});
    console.log('Cleared existing data');

    // Create real users
    const users = [
      {
        name: 'Vaibhav Suthar',
        email: 'vaibhav.suthar@spsu.ac.in',
        password: 'vaibhav123',
        role: 'admin',
        businessName: 'Suthar Electronics & Gadgets',
        businessEmail: 'vaibhav.suthar@spsu.ac.in',
        businessPhone: '+91-9876543210',
        businessAddress: {
          street: '15, MG Road, Commercial Complex',
          city: 'Udaipur',
          state: 'Rajasthan',
          zipCode: '313001',
          country: 'India'
        }
      },
      {
        name: 'Vishal Suthar',
        email: 'vishal.suthar@spsu.ac.in',
        password: 'vishal123',
        role: 'manager',
        businessName: 'Suthar Tech Solutions',
        businessEmail: 'vishal.suthar@spsu.ac.in',
        businessPhone: '+91-9123456789',
        businessAddress: {
          street: '42, Sector 18, Tech Park',
          city: 'Gurugram',
          state: 'Haryana',
          zipCode: '122015',
          country: 'India'
        }
      }
    ];

    for (const userData of users) {
      const user = new User(userData);
      await user.save();
      console.log(`Created user: ${user.name}`);
    }

    // Add sales history to products
    const productsWithHistory = sampleProducts.map(product => ({
      ...product,
      salesHistory: generateSalesHistory(product.totalSold)
    }));

    // Insert sample products
    const insertedProducts = await Product.insertMany(productsWithHistory);
    console.log(`Inserted ${insertedProducts.length} products`);

    // Create sample orders
    for (let i = 0; i < sampleOrders.length; i++) {
      const orderData = sampleOrders[i];
      
      // Add random items to each order
      const numItems = Math.floor(Math.random() * 3) + 1; // 1-3 items per order
      const items = [];
      let totalAmount = 0;
      
      for (let j = 0; j < numItems; j++) {
        const randomProduct = insertedProducts[Math.floor(Math.random() * insertedProducts.length)];
        const quantity = Math.floor(Math.random() * 2) + 1; // 1-2 quantity
        
        items.push({
          product: randomProduct._id,
          quantity: quantity,
          price: randomProduct.price
        });
        
        totalAmount += randomProduct.price * quantity;
      }
      
      const order = new Order({
        ...orderData,
        items: items,
        totalAmount: totalAmount
      });
      
      await order.save();
    }
    
    console.log(`Inserted ${sampleOrders.length} orders`);
    console.log('Database seeded successfully!');
    
    // Display summary
    console.log('\n📊 Seeded Data Summary:');
    console.log('Products:');
    insertedProducts.forEach(product => {
      const stockStatus = product.stock === 0 ? '🔴 OUT OF STOCK' : 
                         product.stock <= product.lowStockThreshold ? '⚠️ LOW STOCK' : '✅ IN STOCK';
      console.log(`  - ${product.name}: ${product.stock} units ${stockStatus}`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run the seeder
seedDatabase();