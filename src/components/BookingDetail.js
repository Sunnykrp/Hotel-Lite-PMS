// Booking detail component with check-in/check-out functionality
'use client';

import { useState } from 'react';
import { useCheckIn, useCheckOut, useCancelBooking } from '@/hooks/useApi';
import { useToast } from '@/components/ui/Toast';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Alert from '@/components/ui/Alert';
import Modal from '@/components/ui/Modal';
import InvoiceViewer from '@/components/InvoiceViewer';
import { 
  formatCurrency, 
  formatDate, 
  formatDateTime, 
  getStatusDisplay, 
  canCheckIn, 
  canCheckOut 
} from '@/lib/utils';
import { BOOKING_STATUS } from '@/lib/types';
import { 
  Calendar, 
  User, 
  Home, 
  CreditCard, 
  Clock, 
  CheckCircle, 
  LogOut, 
  X,
  Receipt
} from 'lucide-react';

export default function BookingDetail({ booking, onClose }) {
  const [showInvoice, setShowInvoice] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  
  const checkInMutation = useCheckIn();
  const checkOutMutation = useCheckOut();
  const cancelMutation = useCancelBooking();
  const toast = useToast();

  const statusDisplay = getStatusDisplay(booking.status);
  const canPerformCheckIn = canCheckIn(booking);
  const canPerformCheckOut = canCheckOut(booking);

  const handleCheckIn = async () => {
    try {
      await checkInMutation.mutateAsync(booking.id);
      toast.success(
        `Guest ${booking.guest.firstName} ${booking.guest.lastName} checked in successfully!`,
        { 
          title: 'Check-in Complete',
          duration: 4000 
        }
      );
    } catch (error) {
      console.error('Check-in failed:', error);
      toast.error(
        error.message || 'Failed to check in guest. Please try again.',
        { 
          title: 'Check-in Failed',
          duration: 6000 
        }
      );
    }
  };

  const handleCheckOut = async () => {
    try {
      const result = await checkOutMutation.mutateAsync(booking.id);
      toast.success(
        `Guest ${booking.guest.firstName} ${booking.guest.lastName} checked out successfully!`,
        { 
          title: 'Check-out Complete',
          duration: 4000 
        }
      );
      if (result.data?.invoice) {
        setShowInvoice(true);
        toast.info(
          'Invoice has been generated and is ready for viewing.',
          { 
            title: 'Invoice Ready',
            duration: 3000 
          }
        );
      }
    } catch (error) {
      console.error('Check-out failed:', error);
      toast.error(
        error.message || 'Failed to check out guest. Please try again.',
        { 
          title: 'Check-out Failed',
          duration: 6000 
        }
      );
    }
  };

  const handleCancel = async () => {
    try {
      await cancelMutation.mutateAsync(booking.id);
      toast.success(
        `Booking for ${booking.guest.firstName} ${booking.guest.lastName} has been cancelled.`,
        { 
          title: 'Booking Cancelled',
          duration: 4000 
        }
      );
      setShowCancelConfirm(false);
      onClose();
    } catch (error) {
      console.error('Cancel failed:', error);
      toast.error(
        error.message || 'Failed to cancel booking. Please try again.',
        { 
          title: 'Cancellation Failed',
          duration: 6000 
        }
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Display mutation errors */}
      {checkInMutation.error && (
        <Alert
          type="error"
          message={checkInMutation.error.message || 'Check-in failed'}
        />
      )}
      {checkOutMutation.error && (
        <Alert
          type="error"
          message={checkOutMutation.error.message || 'Check-out failed'}
        />
      )}
      {cancelMutation.error && (
        <Alert
          type="error"
          message={cancelMutation.error.message || 'Cancellation failed'}
        />
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium text-gray-900">
            Booking #{booking.id.slice(-8)}
          </h3>
          <Badge variant={statusDisplay.color} className="mt-1">
            {statusDisplay.text}
          </Badge>
        </div>
        <div className="flex items-center space-x-2">
          {booking.status === BOOKING_STATUS.CHECKED_OUT && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowInvoice(true)}
            >
              <Receipt className="w-4 h-4 mr-1" />
              View Invoice
            </Button>
          )}
        </div>
      </div>

      {/* Guest Information */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <div className="flex items-center mb-3">
          <User className="w-5 h-5 text-gray-400 mr-2" />
          <h4 className="text-sm font-medium text-gray-900">Guest Information</h4>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <span className="text-sm text-gray-500">Name:</span>
            <p className="text-sm font-medium text-gray-900">
              {booking.guest.firstName} {booking.guest.lastName}
            </p>
          </div>
          <div>
            <span className="text-sm text-gray-500">Email:</span>
            <p className="text-sm font-medium text-gray-900">{booking.guest.email}</p>
          </div>
          <div>
            <span className="text-sm text-gray-500">Phone:</span>
            <p className="text-sm font-medium text-gray-900">{booking.guest.phone}</p>
          </div>
        </div>
      </div>

      {/* Room Information */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <div className="flex items-center mb-3">
          <Home className="w-5 h-5 text-gray-400 mr-2" />
          <h4 className="text-sm font-medium text-gray-900">Room Information</h4>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <span className="text-sm text-gray-500">Room Number:</span>
            <p className="text-sm font-medium text-gray-900">Room {booking.room.number}</p>
          </div>
          <div>
            <span className="text-sm text-gray-500">Room Type:</span>
            <p className="text-sm font-medium text-gray-900">{booking.room.type}</p>
          </div>
          <div>
            <span className="text-sm text-gray-500">Capacity:</span>
            <p className="text-sm font-medium text-gray-900">{booking.room.capacity} guests</p>
          </div>
          <div>
            <span className="text-sm text-gray-500">Base Rate:</span>
            <p className="text-sm font-medium text-gray-900">{formatCurrency(booking.room.baseRate)}/night</p>
          </div>
        </div>
      </div>

      {/* Booking Details */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <div className="flex items-center mb-3">
          <Calendar className="w-5 h-5 text-gray-400 mr-2" />
          <h4 className="text-sm font-medium text-gray-900">Booking Details</h4>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <span className="text-sm text-gray-500">Check-in Date:</span>
            <p className="text-sm font-medium text-gray-900">{formatDate(booking.checkInDate)}</p>
          </div>
          <div>
            <span className="text-sm text-gray-500">Check-out Date:</span>
            <p className="text-sm font-medium text-gray-900">{formatDate(booking.checkOutDate)}</p>
          </div>
          <div>
            <span className="text-sm text-gray-500">Number of Nights:</span>
            <p className="text-sm font-medium text-gray-900">{booking.nights}</p>
          </div>
          <div>
            <span className="text-sm text-gray-500">Rate Plan:</span>
            <p className="text-sm font-medium text-gray-900">
              {booking.ratePlan.name}
              {booking.ratePlan.includesBreakfast && (
                <span className="text-green-600 ml-1">(Breakfast included)</span>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Payment Information */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <div className="flex items-center mb-3">
          <CreditCard className="w-5 h-5 text-gray-400 mr-2" />
          <h4 className="text-sm font-medium text-gray-900">Payment Information</h4>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-500">Total Amount:</span>
          <span className="text-lg font-bold text-gray-900">{formatCurrency(booking.totalAmount)}</span>
        </div>
      </div>

      {/* Timeline */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <div className="flex items-center mb-3">
          <Clock className="w-5 h-5 text-gray-400 mr-2" />
          <h4 className="text-sm font-medium text-gray-900">Timeline</h4>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Created:</span>
            <span className="text-gray-900">{formatDateTime(booking.createdAt)}</span>
          </div>
          {booking.checkedInAt && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Checked In:</span>
              <span className="text-gray-900">{formatDateTime(booking.checkedInAt)}</span>
            </div>
          )}
          {booking.checkedOutAt && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Checked Out:</span>
              <span className="text-gray-900">{formatDateTime(booking.checkedOutAt)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        {canPerformCheckIn && (
          <Button
            variant="success"
            onClick={handleCheckIn}
            loading={checkInMutation.isPending}
          >
            <CheckCircle className="w-4 h-4 mr-2" />
            Check In
          </Button>
        )}
        
        {canPerformCheckOut && (
          <Button
            variant="primary"
            onClick={handleCheckOut}
            loading={checkOutMutation.isPending}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Check Out
          </Button>
        )}

        {booking.status === BOOKING_STATUS.CONFIRMED && (
          <Button
            variant="danger"
            onClick={() => setShowCancelConfirm(true)}
            loading={cancelMutation.isPending}
          >
            <X className="w-4 h-4 mr-2" />
            Cancel Booking
          </Button>
        )}
      </div>

      {/* Cancel Confirmation Modal */}
      <Modal
        isOpen={showCancelConfirm}
        onClose={() => setShowCancelConfirm(false)}
        title="Cancel Booking"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Are you sure you want to cancel this booking? This action cannot be undone.
          </p>
          <div className="flex justify-end space-x-3">
            <Button variant="outline" onClick={() => setShowCancelConfirm(false)}>
              Keep Booking
            </Button>
            <Button
              variant="danger"
              onClick={handleCancel}
              loading={cancelMutation.isPending}
            >
              Cancel Booking
            </Button>
          </div>
        </div>
      </Modal>

      {/* Invoice Modal */}
      <Modal
        isOpen={showInvoice}
        onClose={() => setShowInvoice(false)}
        title="Invoice"
        size="lg"
      >
        <InvoiceViewer bookingId={booking.id} />
      </Modal>
    </div>
  );
}