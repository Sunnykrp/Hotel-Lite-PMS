import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders, mockBooking } from '@/test/test-utils.jsx';
import BookingDetail from '@/components/BookingDetail';
import { BOOKING_STATUS } from '@/lib/types';

// Mock the API hooks
const mockCheckIn = vi.fn();
const mockCheckOut = vi.fn();

vi.mock('@/hooks/useApi', () => ({
  useCheckIn: () => ({
    mutateAsync: mockCheckIn,
    isPending: false,
    error: null
  }),
  useCheckOut: () => ({
    mutateAsync: mockCheckOut,
    isPending: false,
    error: null
  })
}));

// Mock toast
const mockToast = {
  success: vi.fn(),
  error: vi.fn(),
  warning: vi.fn()
};

vi.mock('@/components/ui/Toast', () => ({
  useToast: () => mockToast
}));

describe('BookingDetail', () => {
  const defaultProps = {
    booking: mockBooking,
    onClose: vi.fn()
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockCheckIn.mockResolvedValue({ data: { id: mockBooking.id } });
    mockCheckOut.mockResolvedValue({ data: { id: mockBooking.id } });
  });

  it('should render booking details correctly', () => {
    renderWithProviders(<BookingDetail {...defaultProps} />);

    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('john@example.com')).toBeInTheDocument();
    expect(screen.getByText('Room 101')).toBeInTheDocument();
    expect(screen.getByText('Standard')).toBeInTheDocument();
    expect(screen.getByText(/Oct 7, 2025/)).toBeInTheDocument();
    expect(screen.getByText(/Oct 10, 2025/)).toBeInTheDocument();
    expect(screen.getByText('$360.00')).toBeInTheDocument();
  });

  it('should show confirmed status badge', () => {
    renderWithProviders(<BookingDetail {...defaultProps} />);
    expect(screen.getByText('Confirmed')).toBeInTheDocument();
  });

  it('should show check-in button for confirmed booking', () => {
    renderWithProviders(<BookingDetail {...defaultProps} />);
    expect(screen.getByText(/check in guest/i)).toBeInTheDocument();
  });

  it('should not show check-in button for checked-in booking', () => {
    const checkedInBooking = {
      ...mockBooking,
      status: BOOKING_STATUS.CHECKED_IN
    };
    
    renderWithProviders(
      <BookingDetail {...defaultProps} booking={checkedInBooking} />
    );
    
    expect(screen.queryByText(/check in guest/i)).not.toBeInTheDocument();
    expect(screen.getByText(/check out guest/i)).toBeInTheDocument();
  });

  it('should handle check-in action', async () => {
    const user = userEvent.setup();
    renderWithProviders(<BookingDetail {...defaultProps} />);

    const checkInButton = screen.getByText(/check in guest/i);
    await user.click(checkInButton);

    expect(mockCheckIn).toHaveBeenCalledWith(mockBooking.id);
  });

  it('should handle check-out action', async () => {
    const user = userEvent.setup();
    const checkedInBooking = {
      ...mockBooking,
      status: BOOKING_STATUS.CHECKED_IN
    };
    
    renderWithProviders(
      <BookingDetail {...defaultProps} booking={checkedInBooking} />
    );

    const checkOutButton = screen.getByText(/check out guest/i);
    await user.click(checkOutButton);

    expect(mockCheckOut).toHaveBeenCalledWith(mockBooking.id);
  });

  it('should show booking timeline', () => {
    renderWithProviders(<BookingDetail {...defaultProps} />);
    expect(screen.getByText(/booking timeline/i)).toBeInTheDocument();
    expect(screen.getByText(/booking created/i)).toBeInTheDocument();
  });

  it('should show guest information section', () => {
    renderWithProviders(<BookingDetail {...defaultProps} />);
    expect(screen.getByText(/guest information/i)).toBeInTheDocument();
  });

  it('should show room details section', () => {
    renderWithProviders(<BookingDetail {...defaultProps} />);
    expect(screen.getByText(/room details/i)).toBeInTheDocument();
  });

  it('should show booking summary section', () => {
    renderWithProviders(<BookingDetail {...defaultProps} />);
    expect(screen.getByText(/booking summary/i)).toBeInTheDocument();
  });

  it('should show rate plan information', () => {
    renderWithProviders(<BookingDetail {...defaultProps} />);
    expect(screen.getByText('Standard Rate')).toBeInTheDocument();
  });

  it('should show number of nights', () => {
    renderWithProviders(<BookingDetail {...defaultProps} />);
    expect(screen.getByText('3 nights')).toBeInTheDocument();
  });

  it('should handle close action', async () => {
    const user = userEvent.setup();
    renderWithProviders(<BookingDetail {...defaultProps} />);

    const closeButton = screen.getByText(/close/i);
    await user.click(closeButton);

    expect(defaultProps.onClose).toHaveBeenCalled();
  });
});