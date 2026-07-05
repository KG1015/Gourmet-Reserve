import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

// Load environment variables
dotenv.config();

import authRoutes from './routes/auth.routes';
import tableRoutes from './routes/table.routes';
import reservationRoutes from './routes/reservation.routes';

import { Table } from './models/Table';
import { User } from './models/User';

const app = express();
const PORT = process.env.PORT || 5001;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/restaurant-reservation';

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/tables', tableRoutes);
app.use('/api/reservations', reservationRoutes);

// Base Route
app.get('/', (req, res) => {
  res.send('Restaurant Reservation API is running...');
});

// Database seeding logic
const seedDatabase = async () => {
  try {
    // 1. Seed tables if empty
    const tableCount = await Table.countDocuments();
    if (tableCount === 0) {
      console.log('Seeding initial restaurant tables...');
      const defaultTables = [
        { number: 'Table 1', capacity: 2, isActive: true },
        { number: 'Table 2', capacity: 2, isActive: true },
        { number: 'Table 3', capacity: 4, isActive: true },
        { number: 'Table 4', capacity: 4, isActive: true },
        { number: 'Table 5', capacity: 6, isActive: true },
        { number: 'Table 6', capacity: 8, isActive: true },
      ];
      await Table.insertMany(defaultTables);
      console.log('Tables seeded successfully!');
    }

    // 2. Seed default users if empty
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('Seeding initial users...');
      
      const salt = await bcrypt.genSalt(10);
      const adminPassword = await bcrypt.hash('admin123', salt);
      const customerPassword = await bcrypt.hash('customer123', salt);

      const defaultUsers = [
        {
          username: 'Administrator',
          email: 'admin@restaurant.com',
          password: adminPassword,
          role: 'admin',
        },
        {
          username: 'John Doe',
          email: 'customer@restaurant.com',
          password: customerPassword,
          role: 'customer',
        },
      ];

      await User.insertMany(defaultUsers);
      console.log('Default users seeded successfully! (admin@restaurant.com / admin123 & customer@restaurant.com / customer123)');
    }
  } catch (error) {
    console.error('Error seeding database:', error);
  }
};

// Connect to MongoDB and start server
mongoose
  .connect(MONGODB_URI)
  .then(async () => {
    console.log('Connected to MongoDB successfully.');
    await seedDatabase();
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB:', err);
  });
