import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders, mockRooms, mockRatePlans } from '@/test/test-utils.jsx';
import BookingForm from '@/components/BookingForm';

// Mock the API hooks
vi.mock('@/hooks/useApi', () => ({
  useCreateBooking: () => ({
    mutateAsync: vi.fn().mockResolvedValue({ data: { id: 'new-booking-1' } }),
    isPending: false,
    error: null
  }),
  useBookings: () => ({
    data: { data: [] }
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

describe('BookingForm', () => {
  const defaultProps = {
    rooms: mockRooms,
    ratePlans: mockRatePlans,
    onSuccess: vi.fn(),
    onCancel: vi.fn()
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render form fields correctly', () => {
    renderWithProviders(<BookingForm {...defaultProps} />);

    expect(screen.getByLabelText(/first name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/last name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/phone/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/room/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/rate plan/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/check-in date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/check-out date/i)).toBeInTheDocument();
  });

  it('should show room options correctly', async () => {
    renderWithProviders(<BookingForm {...defaultProps} />);

    const roomSelect = screen.getByLabelText(/room/i);
    fireEvent.click(roomSelect);

    await waitFor(() => {
      expect(screen.getByText(/room 101 - standard/i)).toBeInTheDocument();
      expect(screen.getByText(/room 102 - deluxe/i)).toBeInTheDocument();
    });
  });

  it('should show rate plan options correctly', async () => {
    renderWithProviders(<BookingForm {...defaultProps} />);

    const ratePlanSelect = screen.getByLabelText(/rate plan/i);
    fireEvent.click(ratePlanSelect);

    await waitFor(() => {
      expect(screen.getByText(/standard rate/i)).toBeInTheDocument();
      expect(screen.getByText(/breakfast included/i)).toBeInTheDocument();
    });
  });

  it('should validate required fields', async () => {
    const user = userEvent.setup();
    renderWithProviders(<BookingForm {...defaultProps} />);

    const submitButton = screen.getByText(/create booking/i);
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockToast.warning).toHaveBeenCalled();
    });
  });

  it('should call onCancel when cancel button is clicked', async () => {
    const user = userEvent.setup();
    renderWithProviders(<BookingForm {...defaultProps} />);

    const cancelButton = screen.getByText(/cancel/i);
    await user.click(cancelButton);

    expect(defaultProps.onCancel).toHaveBeenCalled();
  });

  it('should calculate total amount when all required fields are filled', async () => {
    const user = userEvent.setup();
    renderWithProviders(<BookingForm {...defaultProps} />);

    // Fill out the form
    await user.type(screen.getByLabelText(/first name/i), 'John');
    await user.type(screen.getByLabelText(/last name/i), 'Doe');
    await user.type(screen.getByLabelText(/email/i), 'john@example.com');
    await user.type(screen.getByLabelText(/phone/i), '+1-555-0123');
    
    // Select room and rate plan
    await user.selectOptions(screen.getByLabelText(/room/i), 'room-test-1');
    await user.selectOptions(screen.getByLabelText(/rate plan/i), 'rate-test-1');
    
    // Set dates
    await user.type(screen.getByLabelText(/check-in date/i), '2025-10-08');
    await user.type(screen.getByLabelText(/check-out date/i), '2025-10-10');

    await waitFor(() => {
      expect(screen.getByText(/booking summary/i)).toBeInTheDocument();
      expect(screen.getByText(/2/)).toBeInTheDocument(); // nights
    });
  });

  it('should show guest information section', () => {
    renderWithProviders(<BookingForm {...defaultProps} />);
    expect(screen.getByText(/guest information/i)).toBeInTheDocument();
  });

  it('should show booking details section', () => {
    renderWithProviders(<BookingForm {...defaultProps} />);
    expect(screen.getByText(/booking details/i)).toBeInTheDocument();
  });

  it('should disable submit button when no amount calculated', () => {
    renderWithProviders(<BookingForm {...defaultProps} />);
    const submitButton = screen.getByText(/create booking/i);
    expect(submitButton).toBeDisabled();
  });
});