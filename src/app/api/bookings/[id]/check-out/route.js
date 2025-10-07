import { NextResponse } from 'next/server';
import { mockBookings, mockInvoices, calculateInvoice } from '@/lib/mockData';
import { BOOKING_STATUS } from '@/lib/types';
import { canCheckOut } from '@/lib/utils';

// Simulate API delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export async function POST(request, { params }) {
  await delay(500);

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

    // Validate check-out eligibility
    if (!canCheckOut(booking)) {
      return NextResponse.json({
        success: false,
        message: `Cannot check out. Booking status is ${booking.status}`
      }, { status: 400 });
    }

    // Generate invoice if it doesn't exist
    let invoice = mockInvoices.find(inv => inv.bookingId === bookingId);
    if (!invoice) {
      invoice = calculateInvoice(booking);
      mockInvoices.push(invoice);
    }

    // Perform check-out
    mockBookings[bookingIndex] = {
      ...booking,
      status: BOOKING_STATUS.CHECKED_OUT,
      checkedOutAt: new Date().toISOString()
    };

    return NextResponse.json({
      success: true,
      message: 'Guest checked out successfully',
      data: {
        booking: mockBookings[bookingIndex],
        invoice
      }
    });

  } catch (error) {
    console.error('Error checking out:', error);
    return NextResponse.json({
      success: false,
      message: 'Internal server error'
    }, { status: 500 });
  }
}