const dotenv = require('dotenv');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const User = require('../models/User');
const { mockProducts, mockUsers } = require('../data/mockData');

dotenv.config();

const seedDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/furniture_store';
  try {
    console.log('Connecting to MongoDB at:', uri);
    await mongoose.connect(uri);
    console.log('MongoDB connected successfully!');

    // Clear existing
    await Product.deleteMany({});
    await User.deleteMany({});
    console.log('Previous records cleared.');

    // Seed products
    const preparedProducts = mockProducts.map(p => {
      const { _id, ...rest } = p;
      return rest;
    });
    await Product.insertMany(preparedProducts);
    console.log(`✅ ${preparedProducts.length} Products seeded successfully.`);

    // Seed users
    for (const u of mockUsers) {
      await User.create({
        name: u.name,
        email: u.email,
        password: 'password123',
        role: u.role,
        phone: u.phone
      });
    }
    console.log(`✅ ${mockUsers.length} Users seeded successfully.`);

    console.log('🎉 Seeding completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during seeding:', error.message);
    process.exit(1);
  }
};

seedDB();
