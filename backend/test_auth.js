import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';

const test = async () => {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/employee-attendance');
    console.log('Connected to MongoDB...');

    const admin = await User.findOne({ email: 'admin@gmail.com' });
    if (!admin) {
      console.log('❌ admin@gmail.com user not found!');
      process.exit(1);
    }

    console.log('Admin found:', {
      name: admin.name,
      email: admin.email,
      role: admin.role,
      passwordHash: admin.password,
    });

    const isMatch = await bcrypt.compare('Admin@143', admin.password);
    console.log('Match with "Admin@143":', isMatch ? '✅ MATCHED!' : '❌ INVALID!');

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

test();
