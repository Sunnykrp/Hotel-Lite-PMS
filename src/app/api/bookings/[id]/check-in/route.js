import { NextResponse } from 'next/server';
import { mockBookings } from '@/lib/mockData';
import { BOOKING_STATUS } from '@/lib/types';
import { canCheckIn } from '@/lib/utils';

// Simulate API delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export async function POST(request, { params }) {
  await delay(400);

  try {
    const resolvedParams = await params;
    const bookingId = resolvedParams.id;
    const bookingIndex = mockBookings.findIndex(b => b.id === bookingId);
    
    if (bookingIndex === -1) {
      return NextResponse.json({
        success: false,
        message: 'Booking not found'
      }, { status: 404 });
    }

    const booking = mockBookings[bookingIndex];

    // Validate check-in eligibility
    if (!canCheckIn(booking)) {
      let message = 'Cannot check in this booking';
      
      if (booking.status !== BOOKING_STATUS.CONFIRMED) {
        message = `Cannot check in. Booking status is ${booking.status}`;
      } else {
        message = 'Cannot check in. Today is not within the booking dates';
      }

      return NextResponse.json({
        success: false,
        message
      }, { status: 400 });
    }

    // Perform check-in
    mockBookings[bookingIndex] = {
      ...booking,
      status: BOOKING_STATUS.CHECKED_IN,
      checkedInAt: new Date().toISOString()
    };

    return NextResponse.json({
      success: true,
      message: 'Guest checked in successfully',
      data: mockBookings[bookingIndex]
    });

  } catch (error) {
    console.error('Error checking in:', error);
    return NextResponse.json({
      success: false,
      message: 'Internal server error'
    }, { status: 500 });
  }
}