const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./src/models/User');

dotenv.config();

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Check if admin already exists
    const adminExists = await User.findOne({ email: 'admin@ticketflow.com' });
    
    if (adminExists) {
      console.log('Admin user already exists');
    } else {
      await User.create({
        name: 'System Admin',
        email: 'admin@ticketflow.com',
        password: 'AdminPassword123!',
        role: 'admin'
      });
      console.log('Admin user created successfully');
      console.log('Email: admin@ticketflow.com');
      console.log('Password: AdminPassword123!');
    }

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedAdmin();
