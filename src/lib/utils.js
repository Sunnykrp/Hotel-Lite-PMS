import { BOOKING_STATUS } from './types.js';
import { isWithinInterval, parseISO, startOfDay, endOfDay, isSameDay } from 'date-fns';

/**
 * Check if two date ranges overlap
 * @param {string} start1 - First range start date (ISO string)
 * @param {string} end1 - First range end date (ISO string)
 * @param {string} start2 - Second range start date (ISO string)
 * @param {string} end2 - Second range end date (ISO string)
 * @returns {boolean} - True if ranges overlap
 */
export function dateRangesOverlap(start1, end1, start2, end2) {
  const s1 = parseISO(start1);
  const e1 = parseISO(end1);
  const s2 = parseISO(start2);
  const e2 = parseISO(end2);

  return s1 < e2 && s2 < e1;
}

/**
 * Check if a room is available for booking in the given date range
 * @param {string} roomId - Room ID to check
 * @param {string} checkIn - Check-in date (ISO string)
 * @param {string} checkOut - Check-out date (ISO string)
 * @param {Array} bookings - Array of existing bookings
 * @param {string} [excludeBookingId] - Booking ID to exclude from check (for updates)
 * @returns {boolean} - True if room is available
 */
export function isRoomAvailable(roomId, checkIn, checkOut, bookings, excludeBookingId = null) {
  const conflictingBookings = bookings.filter(booking => {
    // Skip cancelled bookings
    if (booking.status === BOOKING_STATUS.CANCELLED) {
      return false;
    }
    
    // Skip the booking we're updating
    if (excludeBookingId && booking.id === excludeBookingId) {
      return false;
    }
    
    // Check if it's the same room and dates overlap
    return booking.room.id === roomId && 
           dateRangesOverlap(booking.checkInDate, booking.checkOutDate, checkIn, checkOut);
  });

  return conflictingBookings.length === 0;
}

/**
 * Check if a booking can be checked in today
 * @param {Object} booking - Booking object
 * @returns {boolean} - True if can check in
 */
export function canCheckIn(booking) {
  if (booking.status !== BOOKING_STATUS.CONFIRMED) {
    return false;
  }

  const today = startOfDay(new Date());
  const checkInDate = startOfDay(parseISO(booking.checkInDate));
  const checkOutDate = startOfDay(parseISO(booking.checkOutDate));

  // Can check in if today is between check-in date (inclusive) and check-out date (exclusive)
  return today >= checkInDate && today < checkOutDate;
}

/**
 * Check if a booking can be checked out
 * @param {Object} booking - Booking object
 * @returns {boolean} - True if can check out
 */
export function canCheckOut(booking) {
  return booking.status === BOOKING_STATUS.CHECKED_IN;
}

/**
 * Check if a booking is eligible for breakfast reservation
 * @param {Object} booking - Booking object
 * @param {string} date - Date to check (ISO string)
 * @returns {boolean} - True if eligible
 */
export function isBreakfastEligible(booking, date) {
  // Must have breakfast included in rate plan
  if (!booking.ratePlan.includesBreakfast) {
    return false;
  }

  // Must be checked in or confirmed
  if (![BOOKING_STATUS.CONFIRMED, BOOKING_STATUS.CHECKED_IN].includes(booking.status)) {
    return false;
  }

  // Date must be within stay period
  const reservationDate = parseISO(date);
  const checkInDate = parseISO(booking.checkInDate);
  const checkOutDate = parseISO(booking.checkOutDate);

  return isWithinInterval(reservationDate, {
    start: checkInDate,
    end: endOfDay(parseISO(booking.checkOutDate))
  }) && reservationDate < checkOutDate; // Can't book breakfast on checkout day
}

/**
 * Generate a unique ID
 * @param {string} prefix - ID prefix
 * @returns {string} - Unique ID
 */
export function generateId(prefix = 'id') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Format currency amount
 * @param {number} amount - Amount to format
 * @returns {string} - Formatted currency string
 */
export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
}

/**
 * Format date for display
 * @param {string|Date} date - Date to format
 * @returns {string} - Formatted date string
 */
export function formatDate(date) {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(dateObj);
}

/**
 * Format date and time for display
 * @param {string|Date} date - Date to format
 * @returns {string} - Formatted date and time string
 */
export function formatDateTime(date) {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(dateObj);
}

/**
 * Get breakfast time slot display text
 * @param {string} slot - Breakfast slot constant
 * @returns {string} - Display text
 */
export function getBreakfastSlotDisplay(slot) {
  const slots = {
    EARLY: 'Early (7:00 - 8:30)',
    NORMAL: 'Normal (8:30 - 10:00)',
    LATE: 'Late (10:00 - 11:30)'
  };
  return slots[slot] || slot;
}

/**
 * Get booking status display styling
 * @param {string} status - Booking status
 * @returns {Object} - Style classes and colors
 */
export function getStatusDisplay(status) {
  const displays = {
    [BOOKING_STATUS.CONFIRMED]: {
      text: 'Confirmed',
      className: 'bg-blue-100 text-blue-800',
      color: 'blue'
    },
    [BOOKING_STATUS.CHECKED_IN]: {
      text: 'Checked In',
      className: 'bg-green-100 text-green-800',
      color: 'green'
    },
    [BOOKING_STATUS.CHECKED_OUT]: {
      text: 'Checked Out',
      className: 'bg-gray-100 text-gray-800',
      color: 'gray'
    },
    [BOOKING_STATUS.CANCELLED]: {
      text: 'Cancelled',
      className: 'bg-red-100 text-red-800',
      color: 'red'
    }
  };
  
  return displays[status] || {
    text: status,
    className: 'bg-gray-100 text-gray-800',
    color: 'gray'
  };
}

/**
 * Validate booking form data
 * @param {Object} formData - Form data to validate
 * @param {Array} bookings - Existing bookings for overlap check
 * @param {string} [excludeBookingId] - Booking ID to exclude from validation
 * @returns {Object} - Validation result with isValid and errors
 */
export function validateBooking(formData, bookings, excludeBookingId = null) {
  const errors = {};
  
  // Required fields
  if (!formData.guestFirstName?.trim()) {
    errors.guestFirstName = 'First name is required';
  }
  if (!formData.guestLastName?.trim()) {
    errors.guestLastName = 'Last name is required';
  }
  if (!formData.guestEmail?.trim()) {
    errors.guestEmail = 'Email is required';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.guestEmail)) {
    errors.guestEmail = 'Invalid email format';
  }
  if (!formData.guestPhone?.trim()) {
    errors.guestPhone = 'Phone is required';
  }
  if (!formData.roomId) {
    errors.roomId = 'Room is required';
  }
  if (!formData.ratePlanId) {
    errors.ratePlanId = 'Rate plan is required';
  }
  if (!formData.checkInDate) {
    errors.checkInDate = 'Check-in date is required';
  }
  if (!formData.checkOutDate) {
    errors.checkOutDate = 'Check-out date is required';
  }

  // Date validation
  if (formData.checkInDate && formData.checkOutDate) {
    const checkIn = parseISO(formData.checkInDate);
    const checkOut = parseISO(formData.checkOutDate);
    const today = startOfDay(new Date());

    if (checkIn < today) {
      errors.checkInDate = 'Check-in date cannot be in the past';
    }
    if (checkOut <= checkIn) {
      errors.checkOutDate = 'Check-out date must be after check-in date';
    }

    // Room availability check
    if (formData.roomId && !isRoomAvailable(
      formData.roomId, 
      formData.checkInDate, 
      formData.checkOutDate, 
      bookings, 
      excludeBookingId
    )) {
      errors.roomId = 'Room is not available for the selected dates';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}