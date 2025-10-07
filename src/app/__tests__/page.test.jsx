import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils.jsx';
import Home from '@/app/page';

// Mock the API hooks
vi.mock('@/hooks/useApi', () => ({
  useBookings: () => ({
    data: {
      data: [
        {
          id: 'booking-1',
          guest: {
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com'
          },
          room: {
            number: '101',
            type: 'Standard'
          },
          ratePlan: {
            name: 'Standard Rate'
          },
          checkInDate: '2025-10-07',
          checkOutDate: '2025-10-10',
          totalAmount: 360,
          status: 'CONFIRMED',
          createdAt: '2025-10-06T12:00:00.000Z'
        },
        {
          id: 'booking-2',
          guest: {
            firstName: 'Jane',
            lastName: 'Smith',
            email: 'jane@example.com'
          },
          room: {
            number: '102',
            type: 'Deluxe'
          },
          ratePlan: {
            name: 'Breakfast Included'
          },
          checkInDate: '2025-10-08',
          checkOutDate: '2025-10-11',
          totalAmount: 540,
          status: 'CHECKED_OUT',
          createdAt: '2025-10-05T12:00:00.000Z'
        }
      ]
    },
    isLoading: false
  })
}));

describe('Dashboard Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render dashboard title', () => {
    renderWithProviders(<Home />);
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Overview of your hotel operations')).toBeInTheDocument();
  });

  it('should display statistics cards', () => {
    renderWithProviders(<Home />);
    
    expect(screen.getByText('Total Bookings')).toBeInTheDocument();
    expect(screen.getByText('Confirmed')).toBeInTheDocument();
    expect(screen.getByText('Checked In')).toBeInTheDocument();
    expect(screen.getByText('Revenue')).toBeInTheDocument();
  });

  it('should show correct booking count', () => {
    renderWithProviders(<Home />);
    expect(screen.getByText('2')).toBeInTheDocument(); // Total bookings
  });

  it('should calculate confirmed bookings', () => {
    renderWithProviders(<Home />);
    
    // Find the confirmed bookings count (should be 1)
    const confirmedSection = screen.getByText('Confirmed').closest('div').closest('div');
    expect(confirmedSection).toContainHTML('1');
  });

  it('should calculate revenue from checked out bookings', () => {
    renderWithProviders(<Home />);
    
    // Should show revenue of $540.00 (only from checked out booking)
    expect(screen.getByText('$540.00')).toBeInTheDocument();
  });

  it('should display recent bookings section', () => {
    renderWithProviders(<Home />);
    expect(screen.getByText('Recent Bookings')).toBeInTheDocument();
    expect(screen.getByText('View all')).toBeInTheDocument();
  });

  it('should show recent booking details', () => {
    renderWithProviders(<Home />);
    
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('john@example.com')).toBeInTheDocument();
    expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    expect(screen.getByText('jane@example.com')).toBeInTheDocument();
  });

  it('should display room information in recent bookings', () => {
    renderWithProviders(<Home />);
    
    expect(screen.getByText(/Room 101/)).toBeInTheDocument();
    expect(screen.getByText(/Room 102/)).toBeInTheDocument();
    expect(screen.getByText(/Standard/)).toBeInTheDocument();
    expect(screen.getByText(/Deluxe/)).toBeInTheDocument();
  });

  it('should show booking amounts', () => {
    renderWithProviders(<Home />);
    
    expect(screen.getByText('$360.00')).toBeInTheDocument();
    expect(screen.getByText('$540.00')).toBeInTheDocument();
  });

  it('should have responsive design classes', () => {
    renderWithProviders(<Home />);
    
    const mainContainer = screen.getByText('Dashboard').closest('div');
    expect(mainContainer).toHaveClass('px-4', 'sm:px-6', 'lg:px-0');
  });

  it('should show view all link', () => {
    renderWithProviders(<Home />);
    
    const viewAllLink = screen.getByText('View all');
    expect(viewAllLink).toHaveAttribute('href', '/bookings');
  });
});