import { NextResponse } from 'next/server';
import { mockBookings, mockRooms, mockRatePlans } from '@/lib/mockData';
import { validateBooking, generateId, isRoomAvailable } from '@/lib/utils';
import { BOOKING_STATUS } from '@/lib/types';
import { differenceInDays } from 'date-fns';

// Simulate API delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export async function GET(request) {
  await delay(300); // Simulate network delay

  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status');
  const roomId = searchParams.get('roomId');
  const startDate = searchParams.get('startDate');
  const endDate = searchParams.get('endDate');

  let filteredBookings = [...mockBookings];

  // Filter by status
  if (status) {
    filteredBookings = filteredBookings.filter(booking => booking.status === status);
  }

  // Filter by room
  if (roomId) {
    filteredBookings = filteredBookings.filter(booking => booking.room.id === roomId);
  }

  // Filter by date range
  if (startDate && endDate) {
    filteredBookings = filteredBookings.filter(booking => {
      const bookingCheckIn = new Date(booking.checkInDate);
      const bookingCheckOut = new Date(booking.checkOutDate);
      const filterStart = new Date(startDate);
      const filterEnd = new Date(endDate);

      // Booking overlaps with filter range
      return bookingCheckIn < filterEnd && bookingCheckOut > filterStart;
    });
  }

  return NextResponse.json({
    success: true,
    data: filteredBookings,
    total: filteredBookings.length
  });
}

export async function POST(request) {
  await delay(500); // Simulate network delay

  try {
    const formData = await request.json();

    // Validate the booking data
    const validation = validateBooking(formData, mockBookings);
    if (!validation.isValid) {
      return NextResponse.json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors
      }, { status: 400 });
    }

    // Find room and rate plan
    const room = mockRooms.find(r => r.id === formData.roomId);
    const ratePlan = mockRatePlans.find(rp => rp.id === formData.ratePlanId);

    if (!room || !ratePlan) {
      return NextResponse.json({
        success: false,
        message: 'Invalid room or rate plan'
      }, { status: 400 });
    }

    // Calculate booking details
    const nights = differenceInDays(new Date(formData.checkOutDate), new Date(formData.checkInDate));
    const baseAmount = room.baseRate * nights;
    const totalAmount = baseAmount * ratePlan.rate;

    // Create new booking
    const newBooking = {
      id: generateId('booking'),
      guest: {
        id: generateId('guest'),
        firstName: formData.guestFirstName,
        lastName: formData.guestLastName,
        email: formData.guestEmail,
        phone: formData.guestPhone
      },
      room,
      ratePlan,
      checkInDate: formData.checkInDate,
      checkOutDate: formData.checkOutDate,
      nights,
      totalAmount,
      status: BOOKING_STATUS.CONFIRMED,
      createdAt: new Date().toISOString()
    };

    // Add to mock data
    mockBookings.push(newBooking);

    return NextResponse.json({
      success: true,
      message: 'Booking created successfully',
      data: newBooking
    });

  } catch (error) {
    console.error('Error creating booking:', error);
    return NextResponse.json({
      success: false,
      message: 'Internal server error'
    }, { status: 500 });
  }
}