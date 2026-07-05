import mongoose from 'mongoose';
import { Table } from './models/Table';
import { User } from './models/User';
import { Reservation } from './models/Reservation';

const MONGODB_URI = 'mongodb://localhost:27017/restaurant-reservation-test';

// Simple table allocation simulator (copied logic from controller for validation)
const allocateTableTest = async (
  date: string,
  timeSlot: string,
  guests: number
): Promise<any | null> => {
  const eligibleTables = await Table.find({
    isActive: true,
    capacity: { $gte: guests }
  });

  if (eligibleTables.length === 0) return null;

  const activeReservations = await Reservation.find({
    date,
    timeSlot,
    status: 'confirmed'
  });
  const reservedTableIds = activeReservations.map(res => res.table.toString());

  const availableTables = eligibleTables.filter(
    table => !reservedTableIds.includes(table._id.toString())
  );

  if (availableTables.length === 0) return null;

  availableTables.sort((a, b) => {
    if (a.capacity !== b.capacity) {
      return a.capacity - b.capacity;
    }
    return a.number.localeCompare(b.number);
  });

  return availableTables[0];
};

const runTests = async () => {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected.');

    // Clear db
    await Table.deleteMany({});
    await User.deleteMany({});
    await Reservation.deleteMany({});
    console.log('Cleaned database.');

    // Seed test tables
    const tables = [
      { number: 'Table 1', capacity: 2, isActive: true }, // fits 2
      { number: 'Table 2', capacity: 4, isActive: true }, // fits up to 4
      { number: 'Table 3', capacity: 8, isActive: true }, // fits up to 8
    ];
    await Table.insertMany(tables);
    console.log('Test tables seeded.');

    // Seed user
    const user = new User({
      username: 'Tester',
      email: 'test@test.com',
      password: 'hash',
      role: 'customer'
    });
    await user.save();
    console.log('Test user created.');

    const date = '2026-07-06';
    const slot = '12:00 - 14:00';

    console.log('\n--- Test 1: Allocate party of 2 (should get Table 1 - capacity 2) ---');
    const table1 = await allocateTableTest(date, slot, 2);
    if (table1 && table1.number === 'Table 1') {
      console.log('PASS: Table 1 allocated.');
      const res = new Reservation({ user: user._id, table: table1._id, date, timeSlot: slot, guests: 2 });
      await res.save();
    } else {
      console.error('FAIL: Expected Table 1, got', table1?.number);
    }

    console.log('\n--- Test 2: Allocate party of 2 (should get Table 2 - capacity 4 since Table 1 is taken) ---');
    const table2 = await allocateTableTest(date, slot, 2);
    if (table2 && table2.number === 'Table 2') {
      console.log('PASS: Table 2 allocated.');
      const res = new Reservation({ user: user._id, table: table2._id, date, timeSlot: slot, guests: 2 });
      await res.save();
    } else {
      console.error('FAIL: Expected Table 2, got', table2?.number);
    }

    console.log('\n--- Test 3: Allocate party of 2 (should get Table 3 - capacity 8 since Table 1 & 2 are taken) ---');
    const table3 = await allocateTableTest(date, slot, 2);
    if (table3 && table3.number === 'Table 3') {
      console.log('PASS: Table 3 allocated.');
      const res = new Reservation({ user: user._id, table: table3._id, date, timeSlot: slot, guests: 2 });
      await res.save();
    } else {
      console.error('FAIL: Expected Table 3, got', table3?.number);
    }

    console.log('\n--- Test 4: Allocate party of 10 (should fail - no table has capacity >= 10) ---');
    const tableHuge = await allocateTableTest(date, slot, 10);
    if (tableHuge === null) {
      console.log('PASS: Failed as expected.');
    } else {
      console.error('FAIL: Expected null, got', tableHuge.number);
    }

    console.log('\n--- Test 5: Allocate party of 2 (should fail - all tables fully booked) ---');
    const tableFull = await allocateTableTest(date, slot, 2);
    if (tableFull === null) {
      console.log('PASS: Failed as expected.');
    } else {
      console.error('FAIL: Expected null, got', tableFull.number);
    }

    console.log('\nAll tests complete.');
  } catch (error) {
    console.error('Test error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database disconnected.');
  }
};

runTests();
