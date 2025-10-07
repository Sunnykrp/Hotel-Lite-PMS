import { NextResponse } from 'next/server';
import { mockInvoices, mockBookings, calculateInvoice } from '@/lib/mockData';

// Simulate API delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export async function GET(request) {
  await delay(300);

  const { searchParams } = new URL(request.url);
  const bookingId = searchParams.get('bookingId');

  if (bookingId) {
    // Get invoice for specific booking
    let invoice = mockInvoices.find(inv => inv.bookingId === bookingId);
    
    if (!invoice) {
      // Generate invoice on-the-fly if it doesn't exist
      const booking = mockBookings.find(b => b.id === bookingId);
      if (!booking) {
        return NextResponse.json({
          success: false,
          message: 'Booking not found'
        }, { status: 404 });
      }
      
      invoice = calculateInvoice(booking);
    }

    return NextResponse.json({
      success: true,
      data: invoice
    });
  }

  // Get all invoices
  return NextResponse.json({
    success: true,
    data: mockInvoices
  });
}