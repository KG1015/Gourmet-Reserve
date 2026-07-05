import { Response } from 'express';
import { Table } from '../models/Table';
import { AuthRequest } from '../middleware/auth';

export const getAllTables = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const tables = await Table.find({}).sort({ number: 1 });
    res.status(200).json(tables);
  } catch (error: any) {
    res.status(500).json({ message: 'Server error fetching tables', error: error.message });
  }
};

export const createTable = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { number, capacity } = req.body;

    if (!number || capacity === undefined) {
      res.status(400).json({ message: 'Table number and seating capacity are required' });
      return;
    }

    const tableCapacity = parseInt(capacity, 10);
    if (isNaN(tableCapacity) || tableCapacity <= 0) {
      res.status(400).json({ message: 'Capacity must be a positive integer' });
      return;
    }

    const existingTable = await Table.findOne({ number: number.trim() });
    if (existingTable) {
      res.status(400).json({ message: 'Table number already exists' });
      return;
    }

    const newTable = new Table({
      number: number.trim(),
      capacity: tableCapacity,
      isActive: true,
    });

    await newTable.save();
    res.status(201).json({ message: 'Table created successfully', table: newTable });
  } catch (error: any) {
    res.status(500).json({ message: 'Server error creating table', error: error.message });
  }
};

export const updateTable = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { number, capacity, isActive } = req.body;

    const table = await Table.findById(id);
    if (!table) {
      res.status(404).json({ message: 'Table not found' });
      return;
    }

    if (number) {
      const existingTable = await Table.findOne({ number: number.trim(), _id: { $ne: id } });
      if (existingTable) {
        res.status(400).json({ message: 'Table number already exists' });
        return;
      }
      table.number = number.trim();
    }

    if (capacity !== undefined) {
      const tableCapacity = parseInt(capacity, 10);
      if (isNaN(tableCapacity) || tableCapacity <= 0) {
        res.status(400).json({ message: 'Capacity must be a positive integer' });
        return;
      }
      table.capacity = tableCapacity;
    }

    if (isActive !== undefined) {
      table.isActive = !!isActive;
    }

    await table.save();
    res.status(200).json({ message: 'Table updated successfully', table });
  } catch (error: any) {
    res.status(500).json({ message: 'Server error updating table', error: error.message });
  }
};

export const deleteTable = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const table = await Table.findById(id);
    if (!table) {
      res.status(404).json({ message: 'Table not found' });
      return;
    }

    // Instead of deleting, we can either hard delete or just set isActive = false.
    // Standard delete can be risky if there are active bookings on that table, so check first.
    // If there are confirmed reservations on this table, warn or reject.
    const activeBookings = await Table.db.model('Reservation').findOne({
      table: id,
      status: 'confirmed'
    });

    if (activeBookings) {
      res.status(400).json({
        message: 'Cannot delete table: It has confirmed active reservations. Please cancel or reassign them first.'
      });
      return;
    }

    await Table.findByIdAndDelete(id);
    res.status(200).json({ message: 'Table deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: 'Server error deleting table', error: error.message });
  }
};
