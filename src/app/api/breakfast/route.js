import { NextResponse } from 'next/server';
import { mockBreakfastSlots, mockBreakfastReservations, mockBookings } from '@/lib/mockData';
import { isBreakfastEligible, generateId } from '@/lib/utils';

// Simulate API delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export async function GET(request) {
  await delay(200);

  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date');
  const bookingId = searchParams.get('bookingId');

  if (date) {
    // Get slots for specific date
    const slots = mockBreakfastSlots.filter(slot => slot.date === date);
    return NextResponse.json({
      success: true,
      data: slots
    });
  }

  if (bookingId) {
    // Get reservations for specific booking
    const reservations = mockBreakfastReservations.filter(res => res.bookingId === bookingId);
    return NextResponse.json({
      success: true,
      data: reservations
    });
  }

  // Get all slots
  return NextResponse.json({
    success: true,
    data: mockBreakfastSlots
  });
}

export async function POST(request) {
  await delay(400);

  try {
    const { bookingId, slotId, guests } = await request.json();

    // Validate booking
    const booking = mockBookings.find(b => b.id === bookingId);
    if (!booking) {
      return NextResponse.json({
        success: false,
        message: 'Booking not found'
      }, { status: 404 });
    }

    // Find slot
    const slotIndex = mockBreakfastSlots.findIndex(s => s.id === slotId);
    if (slotIndex === -1) {
      return NextResponse.json({
        success: false,
        message: 'Breakfast slot not found'
      }, { status: 404 });
    }

    const slot = mockBreakfastSlots[slotIndex];

    // Check eligibility
    if (!isBreakfastEligible(booking, slot.date)) {
      return NextResponse.json({
        success: false,
        message: 'Booking is not eligible for breakfast reservation'
      }, { status: 400 });
    }

    // Check if already reserved
    const existingReservation = mockBreakfastReservations.find(
      res => res.bookingId === bookingId && res.date === slot.date
    );
    if (existingReservation) {
      return NextResponse.json({
        success: false,
        message: 'Breakfast already reserved for this date'
      }, { status: 400 });
    }

    // Check capacity
    if (slot.booked + guests > slot.capacity) {
      return NextResponse.json({
        success: false,
        message: 'Not enough capacity for this breakfast slot'
      }, { status: 400 });
    }

    // Create reservation
    const reservation = {
      id: generateId('breakfast'),
      bookingId,
      slotId,
      date: slot.date,
      timeSlot: slot.timeSlot,
      guests,
      createdAt: new Date().toISOString()
    };

    // Update slot
    mockBreakfastSlots[slotIndex] = {
      ...slot,
      booked: slot.booked + guests,
      bookingIds: [...slot.bookingIds, bookingId]
    };

    // Add reservation
    mockBreakfastReservations.push(reservation);

    return NextResponse.json({
      success: true,
      message: 'Breakfast reservation created successfully',
      data: reservation
    });

  } catch (error) {
    console.error('Error creating breakfast reservation:', error);
    return NextResponse.json({
      success: false,
      message: 'Internal server error'
    }, { status: 500 });
  }
}