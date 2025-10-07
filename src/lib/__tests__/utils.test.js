import { describe, it, expect, beforeEach } from 'vitest';
import { formatCurrency, formatDate, validateBooking, isRoomAvailable, canCheckIn, canCheckOut, isBreakfastEligible } from '@/lib/utils';
import { BOOKING_STATUS } from '@/lib/types';

describe('Utils Functions', () => {
  describe('formatCurrency', () => {
    it('should format currency correctly', () => {
      expect(formatCurrency(100)).toBe('$100.00');
      expect(formatCurrency(1234.56)).toBe('$1,234.56');
      expect(formatCurrency(0)).toBe('$0.00');
    });
  });

  describe('formatDate', () => {
    it('should format dates correctly', () => {
      const date = '2025-10-07';
      const result = formatDate(date);
      expect(result).toMatch(/Oct \d+, 2025/);
    });
  });

  describe('isRoomAvailable', () => {
    const existingBookings = [
      {
        id: 'booking-1',
        room: { id: 'room-1' },
        checkInDate: '2025-10-07',
        checkOutDate: '2025-10-10',
        status: BOOKING_STATUS.CONFIRMED
      }
    ];

    it('should return false for overlapping dates', () => {
      const result = isRoomAvailable('room-1', '2025-10-08', '2025-10-11', existingBookings);
      expect(result).toBe(false);
    });

    it('should return true for non-overlapping dates', () => {
      const result = isRoomAvailable('room-1', '2025-10-11', '2025-10-14', existingBookings);
      expect(result).toBe(true);
    });

    it('should return true for different rooms', () => {
      const result = isRoomAvailable('room-2', '2025-10-08', '2025-10-11', existingBookings);
      expect(result).toBe(true);
    });

    it('should ignore cancelled bookings', () => {
      const bookingsWithCancelled = [
        ...existingBookings,
        {
          id: 'booking-2',
          room: { id: 'room-1' },
          checkInDate: '2025-10-08',
          checkOutDate: '2025-10-11',
          status: BOOKING_STATUS.CANCELLED
        }
      ];
      const result = isRoomAvailable('room-1', '2025-10-08', '2025-10-11', bookingsWithCancelled);
      expect(result).toBe(false); // Still conflicts with booking-1
    });
  });

  describe('canCheckIn', () => {
    it('should allow check-in for confirmed booking on check-in date', () => {
      const booking = {
        status: BOOKING_STATUS.CONFIRMED,
        checkInDate: '2025-10-07',
        checkOutDate: '2025-10-10'
      };
      const result = canCheckIn(booking);
      expect(result).toBe(true);
    });

    it('should not allow check-in for non-confirmed booking', () => {
      const booking = {
        status: BOOKING_STATUS.CHECKED_IN,
        checkInDate: '2025-10-07',
        checkOutDate: '2025-10-10'
      };
      const result = canCheckIn(booking);
      expect(result).toBe(false);
    });

    it('should not allow check-in after check-out date', () => {
      const booking = {
        status: BOOKING_STATUS.CONFIRMED,
        checkInDate: '2025-10-01',
        checkOutDate: '2025-10-05'
      };
      const result = canCheckIn(booking);
      expect(result).toBe(false);
    });
  });

  describe('canCheckOut', () => {
    it('should allow check-out for checked-in booking', () => {
      const booking = {
        status: BOOKING_STATUS.CHECKED_IN
      };
      const result = canCheckOut(booking);
      expect(result).toBe(true);
    });

    it('should not allow check-out for confirmed booking', () => {
      const booking = {
        status: BOOKING_STATUS.CONFIRMED
      };
      const result = canCheckOut(booking);
      expect(result).toBe(false);
    });
  });

  describe('validateBooking', () => {
    const validFormData = {
      guestFirstName: 'John',
      guestLastName: 'Doe',
      guestEmail: 'john@example.com',
      guestPhone: '+1-555-0123',
      roomId: 'room-1',
      ratePlanId: 'rate-1',
      checkInDate: '2025-10-08',
      checkOutDate: '2025-10-10'
    };

    it('should validate correct booking data', () => {
      const result = validateBooking(validFormData, []);
      expect(result.isValid).toBe(true);
      expect(Object.keys(result.errors)).toHaveLength(0);
    });

    it('should require first name', () => {
      const invalidData = { ...validFormData, guestFirstName: '' };
      const result = validateBooking(invalidData, []);
      expect(result.isValid).toBe(false);
      expect(result.errors.guestFirstName).toBe('First name is required');
    });

    it('should validate email format', () => {
      const invalidData = { ...validFormData, guestEmail: 'invalid-email' };
      const result = validateBooking(invalidData, []);
      expect(result.isValid).toBe(false);
      expect(result.errors.guestEmail).toBe('Invalid email format');
    });

    it('should validate check-out after check-in', () => {
      const invalidData = { 
        ...validFormData, 
        checkInDate: '2025-10-10',
        checkOutDate: '2025-10-08'
      };
      const result = validateBooking(invalidData, []);
      expect(result.isValid).toBe(false);
      expect(result.errors.checkOutDate).toBe('Check-out date must be after check-in date');
    });
  });

  describe('isBreakfastEligible', () => {
    it('should return true for eligible booking with breakfast included', () => {
      const booking = {
        ratePlan: { includesBreakfast: true },
        status: BOOKING_STATUS.CHECKED_IN,
        checkInDate: '2025-10-07',
        checkOutDate: '2025-10-10'
      };
      const result = isBreakfastEligible(booking, '2025-10-08');
      expect(result).toBe(true);
    });

    it('should return false for booking without breakfast', () => {
      const booking = {
        ratePlan: { includesBreakfast: false },
        status: BOOKING_STATUS.CHECKED_IN,
        checkInDate: '2025-10-07',
        checkOutDate: '2025-10-10'
      };
      const result = isBreakfastEligible(booking, '2025-10-08');
      expect(result).toBe(false);
    });

    it('should return false for date outside booking period', () => {
      const booking = {
        ratePlan: { includesBreakfast: true },
        status: BOOKING_STATUS.CHECKED_IN,
        checkInDate: '2025-10-07',
        checkOutDate: '2025-10-10'
      };
      const result = isBreakfastEligible(booking, '2025-10-15');
      expect(result).toBe(false);
    });

    it('should return false for checkout day', () => {
      const booking = {
        ratePlan: { includesBreakfast: true },
        status: BOOKING_STATUS.CHECKED_IN,
        checkInDate: '2025-10-07',
        checkOutDate: '2025-10-10'
      };
      const result = isBreakfastEligible(booking, '2025-10-10');
      expect(result).toBe(false);
    });
  });
});