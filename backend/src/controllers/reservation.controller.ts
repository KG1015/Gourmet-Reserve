import { Response } from 'express';
import { Reservation } from '../models/Reservation';
import { Table } from '../models/Table';
import { AuthRequest } from '../middleware/auth';

// Helper: Validate YYYY-MM-DD date format and ensure it's not in the past
const isValidDate = (dateStr: string): boolean => {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateStr)) return false;

  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return false;

  // Compare with current local date (reset time to midnight for simple date comparison)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const checkDate = new Date(dateStr);
  checkDate.setHours(0, 0, 0, 0);

  return checkDate >= today;
};

// Allowed pre-defined time slots
const ALLOWED_SLOTS = [
  '12:00 - 14:00',
  '14:00 - 16:00',
  '18:00 - 20:00',
  '20:00 - 22:00'
];

/**
 * Core table allocation logic:
 * Finds a suitable active table for a given date, timeSlot, and guest count.
 * Optionally excludes a specific reservation ID (useful when updating a booking).
 */
const allocateTable = async (
  date: string,
  timeSlot: string,
  guests: number,
  excludeReservationId?: string
): Promise<any | null> => {
  // 1. Get all active tables that can accommodate the guests
  const eligibleTables = await Table.find({
    isActive: true,
    capacity: { $gte: guests }
  });

  if (eligibleTables.length === 0) {
    return null; // No tables have enough capacity
  }

  // 2. Find tables already reserved for the date and time slot
  const reservationQuery: any = {
    date,
    timeSlot,
    status: 'confirmed'
  };

  if (excludeReservationId) {
    reservationQuery._id = { $ne: excludeReservationId };
  }

  const activeReservations = await Reservation.find(reservationQuery);
  const reservedTableIds = activeReservations.map(res => res.table.toString());

  // 3. Filter out reserved tables
  const availableTables = eligibleTables.filter(
    table => !reservedTableIds.includes(table._id.toString())
  );

  if (availableTables.length === 0) {
    return null; // All eligible tables are booked
  }

  // 4. Seating Optimization: Select table with smallest capacity that fits the guests
  // (e.g. don't waste an 8-seater on a party of 2 if a 2-seater or 4-seater is available)
  availableTables.sort((a, b) => {
    if (a.capacity !== b.capacity) {
      return a.capacity - b.capacity;
    }
    return a.number.localeCompare(b.number); // Alphabetical tie breaker
  });

  return availableTables[0];
};

export const createReservation = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { date, timeSlot, guests } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ message: 'User not authenticated' });
      return;
    }

    // Input Validations
    if (!date || !timeSlot || guests === undefined) {
      res.status(400).json({ message: 'Date, time slot, and number of guests are required' });
      return;
    }

    if (!isValidDate(date)) {
      res.status(400).json({ message: 'Please provide a valid date that is today or in the future (YYYY-MM-DD)' });
      return;
    }

    if (!ALLOWED_SLOTS.includes(timeSlot)) {
      res.status(400).json({ message: `Invalid time slot. Allowed slots: ${ALLOWED_SLOTS.join(', ')}` });
      return;
    }

    const guestCount = parseInt(guests, 10);
    if (isNaN(guestCount) || guestCount <= 0) {
      res.status(400).json({ message: 'Guests count must be a positive integer' });
      return;
    }

    // Allocate table
    const table = await allocateTable(date, timeSlot, guestCount);

    if (!table) {
      res.status(409).json({
        message: 'No table is available with sufficient capacity for the requested date, time, and guest count.'
      });
      return;
    }

    const newReservation = new Reservation({
      user: userId,
      table: table._id,
      date,
      timeSlot,
      guests: guestCount,
      status: 'confirmed'
    });

    await newReservation.save();

    // Return reservation populated with table details
    const populatedReservation = await Reservation.findById(newReservation._id)
      .populate('table')
      .populate('user', 'username email');

    res.status(201).json({
      message: 'Reservation created successfully',
      reservation: populatedReservation
    });
  } catch (error: any) {
    res.status(500).json({ message: 'Server error creating reservation', error: error.message });
  }
};

export const getMyReservations = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ message: 'User not authenticated' });
      return;
    }

    const reservations = await Reservation.find({ user: userId })
      .populate('table')
      .sort({ date: 1, timeSlot: 1 });

    res.status(200).json(reservations);
  } catch (error: any) {
    res.status(500).json({ message: 'Server error fetching user reservations', error: error.message });
  }
};

export const cancelMyReservation = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ message: 'User not authenticated' });
      return;
    }

    const reservation = await Reservation.findOne({ _id: id, user: userId });

    if (!reservation) {
      res.status(404).json({ message: 'Reservation not found or unauthorized' });
      return;
    }

    if (reservation.status === 'cancelled') {
      res.status(400).json({ message: 'Reservation is already cancelled' });
      return;
    }

    reservation.status = 'cancelled';
    await reservation.save();

    res.status(200).json({ message: 'Reservation cancelled successfully', reservation });
  } catch (error: any) {
    res.status(500).json({ message: 'Server error cancelling reservation', error: error.message });
  }
};

// Admin Functions

export const getAllReservations = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { date } = req.query;
    const query: any = {};

    if (date && typeof date === 'string') {
      query.date = date;
    }

    const reservations = await Reservation.find(query)
      .populate('table')
      .populate('user', 'username email role')
      .sort({ date: 1, timeSlot: 1 });

    res.status(200).json(reservations);
  } catch (error: any) {
    res.status(500).json({ message: 'Server error fetching reservations', error: error.message });
  }
};

export const updateReservation = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { date, timeSlot, guests, status } = req.body;

    const reservation = await Reservation.findById(id).populate('table');
    if (!reservation) {
      res.status(404).json({ message: 'Reservation not found' });
      return;
    }

    // Store update values, falling back to existing values if not provided
    const targetDate = date || reservation.date;
    const targetSlot = timeSlot || reservation.timeSlot;
    const targetGuests = guests !== undefined ? parseInt(guests, 10) : reservation.guests;
    const targetStatus = status || reservation.status;

    // Validate inputs if date, slot or guests are changing
    if (date || timeSlot || guests !== undefined) {
      if (!isValidDate(targetDate)) {
        res.status(400).json({ message: 'Please provide a valid date that is today or in the future (YYYY-MM-DD)' });
        return;
      }

      if (!ALLOWED_SLOTS.includes(targetSlot)) {
        res.status(400).json({ message: `Invalid time slot. Allowed slots: ${ALLOWED_SLOTS.join(', ')}` });
        return;
      }

      if (isNaN(targetGuests) || targetGuests <= 0) {
        res.status(400).json({ message: 'Guests count must be a positive integer' });
        return;
      }
    }

    let allocatedTableId = reservation.table._id;

    // Reallocate table if status is confirmed AND (date, slot, or guests change, or it's moving from cancelled to confirmed)
    const isReallocating = 
      targetStatus === 'confirmed' && (
        reservation.status === 'cancelled' ||
        targetDate !== reservation.date ||
        targetSlot !== reservation.timeSlot ||
        targetGuests !== reservation.guests
      );

    if (isReallocating) {
      const table = await allocateTable(targetDate, targetSlot, targetGuests, id as string);
      if (!table) {
        res.status(409).json({
          message: 'Cannot update reservation: No table with sufficient capacity is available for the new date/time.'
        });
        return;
      }
      allocatedTableId = table._id;
    }

    // Update reservation details
    reservation.date = targetDate;
    reservation.timeSlot = targetSlot;
    reservation.guests = targetGuests;
    reservation.status = targetStatus;
    reservation.table = allocatedTableId;

    await reservation.save();

    const updatedRes = await Reservation.findById(id)
      .populate('table')
      .populate('user', 'username email');

    res.status(200).json({ message: 'Reservation updated successfully', reservation: updatedRes });
  } catch (error: any) {
    res.status(500).json({ message: 'Server error updating reservation', error: error.message });
  }
};

export const cancelReservationAdmin = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const reservation = await Reservation.findById(id);
    if (!reservation) {
      res.status(404).json({ message: 'Reservation not found' });
      return;
    }

    if (reservation.status === 'cancelled') {
      res.status(400).json({ message: 'Reservation is already cancelled' });
      return;
    }

    reservation.status = 'cancelled';
    await reservation.save();

    const populatedRes = await Reservation.findById(id)
      .populate('table')
      .populate('user', 'username email');

    res.status(200).json({ message: 'Reservation cancelled by administrator', reservation: populatedRes });
  } catch (error: any) {
    res.status(500).json({ message: 'Server error cancelling reservation', error: error.message });
  }
};
