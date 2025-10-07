import { NextResponse } from 'next/server';
import { mockRatePlans } from '@/lib/mockData';

// Simulate API delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export async function GET() {
  await delay(200);

  return NextResponse.json({
    success: true,
    data: mockRatePlans
  });
}