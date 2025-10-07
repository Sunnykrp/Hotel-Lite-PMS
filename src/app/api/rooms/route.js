import { NextResponse } from 'next/server';
import { mockRooms } from '@/lib/mockData';

// Simulate API delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export async function GET() {
  await delay(200);

  return NextResponse.json({
    success: true,
    data: mockRooms
  });
}