import { BOOKING_STATUS, BREAKFAST_SLOTS, ROOM_TYPES } from './types.js';
import { addDays, format } from 'date-fns';

// Generate some sample dates
const today = new Date();
const tomorrow = addDays(today, 1);
const dayAfterTomorrow = addDays(today, 2);
const lastWeek = addDays(today, -7);
const nextWeek = addDays(today, 7);

// Mock Rooms Data
export const mockRooms = [
  {
    id: 'room-1',
    number: '101',
    type: ROOM_TYPES.STANDARD,
    capacity: 2,
    baseRate: 120
  },
  {
    id: 'room-2',
    number: '102',
    type: ROOM_TYPES.STANDARD,
    capacity: 2,
    baseRate: 120
  },
  {
    id: 'room-3',
    number: '201',
    type: ROOM_TYPES.DELUXE,
    capacity: 3,
    baseRate: 180
  },
  {
    id: 'room-4',
    number: '202',
    type: ROOM_TYPES.DELUXE,
    capacity: 3,
    baseRate: 180
  },
  {
    id: 'room-5',
    number: '301',
    type: ROOM_TYPES.SUITE,
    capacity: 4,
    baseRate: 300
  }
];

// Mock Rate Plans
export const mockRatePlans = [
  {
    id: 'rate-1',
    name: 'Standard Rate',
    rate: 1.0, // Multiplier for base rate
    includesBreakfast: false
  },
  {
    id: 'rate-2',
    name: 'Breakfast Included',
    rate: 1.2, // 20% premium
    includesBreakfast: true
  },
  {
    id: 'rate-3',
    name: 'Weekend Special',
    rate: 0.9, // 10% discount
    includesBreakfast: false
  }
];

// Mock Guests Data
export const mockGuests = [
  {
    id: 'guest-1',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@email.com',
    phone: '+1-555-0123'
  },
  {
    id: 'guest-2',
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane.smith@email.com',
    phone: '+1-555-0456'
  },
  {
    id: 'guest-3',
    firstName: 'Bob',
    lastName: 'Johnson',
    email: 'bob.johnson@email.com',
    phone: '+1-555-0789'
  },
  {
    id: 'guest-4',
    firstName: 'Alice',
    lastName: 'Brown',
    email: 'alice.brown@email.com',
    phone: '+1-555-0321'
  }
];

// Mock Bookings Data
if (!global.__mockBookings) {
  global.__mockBookings = [
    {
      id: 'booking-1',
      guest: mockGuests[0],
      room: mockRooms[0],
      ratePlan: mockRatePlans[1], // Breakfast included
      checkInDate: format(lastWeek, 'yyyy-MM-dd'),
      checkOutDate: format(addDays(lastWeek, 3), 'yyyy-MM-dd'),
      nights: 3,
      totalAmount: 432, // 120 * 1.2 * 3 = 432
      status: BOOKING_STATUS.CHECKED_OUT,
      createdAt: format(addDays(lastWeek, -2), 'yyyy-MM-dd\'T\'HH:mm:ss.SSS\'Z\''),
      checkedInAt: format(lastWeek, 'yyyy-MM-dd\'T\'14:00:00.000\'Z\''),
      checkedOutAt: format(addDays(lastWeek, 3), 'yyyy-MM-dd\'T\'11:00:00.000\'Z\'')
    },
    {
      id: 'booking-2',
      guest: mockGuests[1],
      room: mockRooms[1],
      ratePlan: mockRatePlans[0], // Standard rate
      checkInDate: format(today, 'yyyy-MM-dd'),
      checkOutDate: format(addDays(today, 2), 'yyyy-MM-dd'),
      nights: 2,
      totalAmount: 240, // 120 * 1.0 * 2 = 240
      status: BOOKING_STATUS.CONFIRMED,
      createdAt: format(addDays(today, -1), 'yyyy-MM-dd\'T\'HH:mm:ss.SSS\'Z\'')
    },
    {
      id: 'booking-3',
      guest: mockGuests[2],
      room: mockRooms[2],
      ratePlan: mockRatePlans[1], // Breakfast included
      checkInDate: format(tomorrow, 'yyyy-MM-dd'),
      checkOutDate: format(addDays(tomorrow, 4), 'yyyy-MM-dd'),
      nights: 4,
      totalAmount: 864, // 180 * 1.2 * 4 = 864
      status: BOOKING_STATUS.CONFIRMED,
      createdAt: format(today, 'yyyy-MM-dd\'T\'HH:mm:ss.SSS\'Z\'')
    },
    {
      id: 'booking-4',
      guest: mockGuests[3],
      room: mockRooms[4],
      ratePlan: mockRatePlans[2], // Weekend special
      checkInDate: format(nextWeek, 'yyyy-MM-dd'),
      checkOutDate: format(addDays(nextWeek, 2), 'yyyy-MM-dd'),
      nights: 2,
      totalAmount: 540, // 300 * 0.9 * 2 = 540
      status: BOOKING_STATUS.CONFIRMED,
      createdAt: format(today, 'yyyy-MM-dd\'T\'HH:mm:ss.SSS\'Z\'')
    }
  ];
}

export let mockBookings = global.__mockBookings;

// Mock Breakfast Slots
export let mockBreakfastSlots = [];

// Generate breakfast slots for the next 30 days
for (let i = 0; i < 30; i++) {
  const date = format(addDays(today, i), 'yyyy-MM-dd');
  
  Object.values(BREAKFAST_SLOTS).forEach(slot => {
    mockBreakfastSlots.push({
      id: `slot-${date}-${slot}`,
      date,
      timeSlot: slot,
      capacity: 20,
      booked: 0,
      bookingIds: []
    });
  });
}

// Mock Breakfast Reservations
export let mockBreakfastReservations = [
  {
    id: 'breakfast-1',
    bookingId: 'booking-1',
    slotId: `slot-${format(lastWeek, 'yyyy-MM-dd')}-${BREAKFAST_SLOTS.NORMAL}`,
    date: format(lastWeek, 'yyyy-MM-dd'),
    timeSlot: BREAKFAST_SLOTS.NORMAL,
    guests: 2,
    createdAt: format(lastWeek, 'yyyy-MM-dd\'T\'HH:mm:ss.SSS\'Z\'')
  }
];

// Update breakfast slot with reservation
const slotToUpdate = mockBreakfastSlots.find(
  slot => slot.id === `slot-${format(lastWeek, 'yyyy-MM-dd')}-${BREAKFAST_SLOTS.NORMAL}`
);
if (slotToUpdate) {
  slotToUpdate.booked = 2;
  slotToUpdate.bookingIds = ['booking-1'];
}

// Mock Invoices
if (!global.__mockInvoices) {
  global.__mockInvoices = [
    {
      id: 'invoice-1',
      bookingId: 'booking-1',
      baseAmount: 360, // 120 * 3
      taxRate: 0.12, // 12% tax
      taxAmount: 43.2, // (360 * 1.2) * 0.12
      totalAmount: 475.2, // 432 + 43.2
      generatedAt: format(addDays(lastWeek, 3), 'yyyy-MM-dd\'T\'11:30:00.000\'Z\''),
      lineItems: [
        {
          description: 'Room 101 - Standard (3 nights)',
          amount: 360
        },
        {
          description: 'Breakfast Included Rate (20% premium)',
          amount: 72
        },
        {
          description: 'Tax (12%)',
          amount: 43.2
        }
      ]
    }
  ];
}

export let mockInvoices = global.__mockInvoices;

// Helper function to calculate invoice for a booking
export function calculateInvoice(booking) {
  const baseAmount = booking.room.baseRate * booking.nights;
  const rateAmount = baseAmount * booking.ratePlan.rate;
  const taxRate = 0.12; // 12% tax
  const taxAmount = rateAmount * taxRate;
  const totalAmount = rateAmount + taxAmount;

  const lineItems = [
    {
      description: `Room ${booking.room.number} - ${booking.room.type} (${booking.nights} nights)`,
      amount: baseAmount
    }
  ];

  if (booking.ratePlan.rate !== 1.0) {
    const rateAdjustment = rateAmount - baseAmount;
    lineItems.push({
      description: `${booking.ratePlan.name} (${booking.ratePlan.rate > 1 ? '+' : ''}${((booking.ratePlan.rate - 1) * 100).toFixed(0)}%)`,
      amount: rateAdjustment
    });
  }

  lineItems.push({
    description: `Tax (${(taxRate * 100).toFixed(0)}%)`,
    amount: taxAmount
  });

  const invoice = {
    id: `invoice-${booking.id}`,
    bookingId: booking.id,
    baseAmount,
    taxRate,
    taxAmount,
    totalAmount,
    generatedAt: new Date().toISOString(),
    lineItems
  };

  // Add to global mock invoices array
  const existingIndex = mockInvoices.findIndex(inv => inv.bookingId === booking.id);
  if (existingIndex === -1) {
    mockInvoices.push(invoice);
  } else {
    mockInvoices[existingIndex] = invoice;
  }

  return invoice;
}