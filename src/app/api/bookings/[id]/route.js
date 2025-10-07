import { NextResponse } from 'next/server';
import { mockBookings } from '@/lib/mockData';
import { BOOKING_STATUS } from '@/lib/types';
import { canCheckIn, canCheckOut } from '@/lib/utils';

// Simulate API delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export async function GET(request, { params }) {
  await delay(200);

  const resolvedParams = await params;
  const bookingId = resolvedParams.id;
  const booking = mockBookings.find(b => b.id === bookingId);

  if (!booking) {
    return NextResponse.json({
      success: false,
      message: 'Booking not found'
    }, { status: 404 });
  }

  return NextResponse.json({
    success: true,
    data: booking
  });
}

export async function PUT(request, { params }) {
  await delay(400);

  try {
    const resolvedParams = await params;
    const bookingId = resolvedParams.id;
    const updates = await request.json();
    
    const bookingIndex = mockBookings.findIndex(b => b.id === bookingId);
    if (bookingIndex === -1) {
      return NextResponse.json({
        success: false,
        message: 'Booking not found'
      }, { status: 404 });
    }

    const booking = mockBookings[bookingIndex];

    // Update booking
    mockBookings[bookingIndex] = {
      ...booking,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    return NextResponse.json({
      success: true,
      message: 'Booking updated successfully',
      data: mockBookings[bookingIndex]
    });

  } catch (error) {
    console.error('Error updating booking:', error);
    return NextResponse.json({
      success: false,
      message: 'Internal server error'
    }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  await delay(300);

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

    // Don't actually delete, just mark as cancelled
    mockBookings[bookingIndex].status = BOOKING_STATUS.CANCELLED;
    mockBookings[bookingIndex].cancelledAt = new Date().toISOString();

    return NextResponse.json({
      success: true,
      message: 'Booking cancelled successfully',
      data: mockBookings[bookingIndex]
    });

  } catch (error) {
    console.error('Error cancelling booking:', error);
    return NextResponse.json({
      success: false,
      message: 'Internal server error'
    }, { status: 500 });
  }
}