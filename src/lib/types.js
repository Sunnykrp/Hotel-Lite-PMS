// Data types for the Hotel PMS system

/**
 * @typedef {Object} Guest
 * @property {string} id - Unique guest identifier
 * @property {string} firstName - Guest's first name
 * @property {string} lastName - Guest's last name
 * @property {string} email - Guest's email address
 * @property {string} phone - Guest's phone number
 */

/**
 * @typedef {Object} Room
 * @property {string} id - Unique room identifier
 * @property {string} number - Room number (e.g., "101", "202")
 * @property {string} type - Room type (e.g., "Standard", "Deluxe", "Suite")
 * @property {number} capacity - Maximum guests
 * @property {number} baseRate - Base rate per night
 */

/**
 * @typedef {Object} RatePlan
 * @property {string} id - Unique rate plan identifier
 * @property {string} name - Rate plan name
 * @property {number} rate - Rate per night
 * @property {boolean} includesBreakfast - Whether breakfast is included
 */

/**
 * @typedef {Object} Booking
 * @property {string} id - Unique booking identifier
 * @property {Guest} guest - Guest information
 * @property {Room} room - Room details
 * @property {RatePlan} ratePlan - Rate plan details
 * @property {string} checkInDate - Check-in date (ISO string)
 * @property {string} checkOutDate - Check-out date (ISO string)
 * @property {number} nights - Number of nights
 * @property {number} totalAmount - Total booking amount
 * @property {string} status - Booking status: "CONFIRMED", "CHECKED_IN", "CHECKED_OUT", "CANCELLED"
 * @property {string} createdAt - Creation timestamp
 * @property {string} [checkedInAt] - Check-in timestamp
 * @property {string} [checkedOutAt] - Check-out timestamp
 */

/**
 * @typedef {Object} Invoice
 * @property {string} id - Unique invoice identifier
 * @property {string} bookingId - Associated booking ID
 * @property {number} baseAmount - Base amount (nights × rate)
 * @property {number} taxRate - Tax percentage (e.g., 0.1 for 10%)
 * @property {number} taxAmount - Calculated tax amount
 * @property {number} totalAmount - Total amount including tax
 * @property {string} generatedAt - Invoice generation timestamp
 * @property {Object[]} lineItems - Detailed breakdown
 * @property {string} lineItems[].description - Line item description
 * @property {number} lineItems[].amount - Line item amount
 */

/**
 * @typedef {Object} BreakfastSlot
 * @property {string} id - Unique slot identifier
 * @property {string} date - Date (ISO string)
 * @property {string} timeSlot - Time slot: "EARLY", "NORMAL", "LATE"
 * @property {number} capacity - Maximum capacity for this slot
 * @property {number} booked - Currently booked count
 * @property {string[]} bookingIds - Array of booking IDs that reserved this slot
 */

/**
 * @typedef {Object} BreakfastReservation
 * @property {string} id - Unique reservation identifier
 * @property {string} bookingId - Associated booking ID
 * @property {string} slotId - Associated breakfast slot ID
 * @property {string} date - Reservation date
 * @property {string} timeSlot - Time slot
 * @property {number} guests - Number of guests
 * @property {string} createdAt - Creation timestamp
 */

// Booking status constants
export const BOOKING_STATUS = {
  CONFIRMED: 'CONFIRMED',
  CHECKED_IN: 'CHECKED_IN',
  CHECKED_OUT: 'CHECKED_OUT',
  CANCELLED: 'CANCELLED'
};

// Breakfast time slots
export const BREAKFAST_SLOTS = {
  EARLY: 'EARLY',    // 7:00 - 8:30
  NORMAL: 'NORMAL',  // 8:30 - 10:00
  LATE: 'LATE'       // 10:00 - 11:30
};

// Room types
export const ROOM_TYPES = {
  STANDARD: 'Standard',
  DELUXE: 'Deluxe',
  SUITE: 'Suite'
};