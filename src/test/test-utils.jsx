import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastProvider } from '@/components/ui/Toast';

// Test utilities for React Query
export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
      mutations: {
        retry: false,
      },
    },
  });
}

// Custom render function with providers
export function renderWithProviders(ui, options = {}) {
  const { queryClient = createTestQueryClient(), ...renderOptions } = options;

  function Wrapper({ children }) {
    return (
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          {children}
        </ToastProvider>
      </QueryClientProvider>
    );
  }

  const result = render(ui, { wrapper: Wrapper, ...renderOptions });
  
  // Add userEvent to the result
  return {
    ...result,
    user: userEvent.setup()
  };
}

// Mock booking data for tests
export const mockBooking = {
  id: 'booking-test-1',
  guest: {
    id: 'guest-test-1',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    phone: '+1-555-0123'
  },
  room: {
    id: 'room-test-1',
    number: '101',
    type: 'Standard',
    capacity: 2,
    baseRate: 120
  },
  ratePlan: {
    id: 'rate-test-1',
    name: 'Standard Rate',
    rate: 1.0,
    includesBreakfast: false
  },
  checkInDate: '2025-10-07',
  checkOutDate: '2025-10-10',
  nights: 3,
  totalAmount: 360,
  status: 'CONFIRMED',
  createdAt: '2025-10-06T12:00:00.000Z'
};

export const mockRooms = [
  {
    id: 'room-test-1',
    number: '101',
    type: 'Standard',
    capacity: 2,
    baseRate: 120
  },
  {
    id: 'room-test-2',
    number: '102',
    type: 'Deluxe',
    capacity: 3,
    baseRate: 180
  }
];

export const mockRatePlans = [
  {
    id: 'rate-test-1',
    name: 'Standard Rate',
    rate: 1.0,
    includesBreakfast: false
  },
  {
    id: 'rate-test-2',
    name: 'Breakfast Included',
    rate: 1.2,
    includesBreakfast: true
  }
];

// Re-export everything from testing-library
export * from '@testing-library/react';
export { screen };