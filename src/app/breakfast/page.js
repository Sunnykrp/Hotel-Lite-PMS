'use client';

import { useState } from 'react';
import Layout from '@/components/Layout';
import { 
  useBreakfastSlots, 
  useBookings, 
  useCreateBreakfastReservation 
} from '@/hooks/useApi';
import { useToast } from '@/components/ui/Toast';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Alert from '@/components/ui/Alert';
import Badge from '@/components/ui/Badge';
import { 
  formatDate, 
  getBreakfastSlotDisplay, 
  isBreakfastEligible 
} from '@/lib/utils';
import { BOOKING_STATUS, BREAKFAST_SLOTS } from '@/lib/types';
import { format, addDays, startOfDay } from 'date-fns';
import { Coffee, Plus, Users, Clock } from 'lucide-react';

export default function BreakfastPage() {
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [showReservationModal, setShowReservationModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);

  const { data: slotsData, isLoading: slotsLoading } = useBreakfastSlots({ date: selectedDate });
  const { data: bookingsData } = useBookings();
  const createReservationMutation = useCreateBreakfastReservation();

  const slots = slotsData?.data || [];
  const bookings = bookingsData?.data || [];

  // Get eligible bookings for breakfast (checked in or confirmed with breakfast included)
  const eligibleBookings = bookings.filter(booking => 
    isBreakfastEligible(booking, selectedDate)
  );

  // Generate next 7 days for date selection
  const dateOptions = [];
  for (let i = 0; i < 7; i++) {
    const date = addDays(new Date(), i);
    dateOptions.push({
      value: format(date, 'yyyy-MM-dd'),
      label: format(date, 'MMM dd, yyyy'),
      isToday: i === 0
    });
  }

  const handleMakeReservation = (slot) => {
    setSelectedSlot(slot);
    setShowReservationModal(true);
  };

  if (slotsLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="px-4 sm:px-0">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Breakfast Reservations</h1>
          <p className="mt-1 text-sm text-gray-600">
            Manage breakfast slot reservations for guests
          </p>
        </div>

        {/* Date Selection */}
        <div className="bg-white p-4 rounded-lg shadow mb-6">
          <h3 className="text-sm font-medium text-gray-900 mb-3">Select Date</h3>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-7">
            {dateOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setSelectedDate(option.value)}
                className={`p-3 text-sm rounded-md border transition-colors ${
                  selectedDate === option.value
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                } ${option.isToday ? 'ring-2 ring-blue-200' : ''}`}
              >
                <div className="font-medium">{option.label}</div>
                {option.isToday && (
                  <div className="text-xs opacity-75">Today</div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Eligible Bookings Info */}
        {eligibleBookings.length > 0 && (
          <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg mb-6">
            <div className="flex items-center">
              <Coffee className="w-5 h-5 text-blue-500 mr-2" />
              <div>
                <h3 className="text-sm font-medium text-blue-900">
                  {eligibleBookings.length} guests eligible for breakfast on {formatDate(selectedDate)}
                </h3>
                <p className="text-sm text-blue-700 mt-1">
                  Guests with breakfast-included rate plans can make reservations.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Breakfast Slots */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {Object.values(BREAKFAST_SLOTS).map((timeSlot) => {
            const slot = slots.find(s => s.timeSlot === timeSlot);
            const availableSpots = slot ? slot.capacity - slot.booked : 0;
            const utilizationPercent = slot ? (slot.booked / slot.capacity) * 100 : 0;

            return (
              <div key={timeSlot} className="bg-white rounded-lg shadow overflow-hidden">
                {/* Slot Header */}
                <div className="p-6 border-b">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-medium text-gray-900">
                      {getBreakfastSlotDisplay(timeSlot)}
                    </h3>
                    <Badge 
                      variant={availableSpots > 5 ? 'success' : availableSpots > 0 ? 'warning' : 'danger'}
                    >
                      {availableSpots} spots left
                    </Badge>
                  </div>
                  
                  {/* Capacity Bar */}
                  <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                    <div
                      className={`h-2 rounded-full ${
                        utilizationPercent < 70 ? 'bg-green-500' : 
                        utilizationPercent < 90 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${utilizationPercent}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center">
                      <Users className="w-4 h-4 mr-1" />
                      {slot?.booked || 0} / {slot?.capacity || 0} reserved
                    </div>
                    <div className="flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      {timeSlot.toLowerCase()}
                    </div>
                  </div>
                </div>

                {/* Slot Content */}
                <div className="p-6">
                  {availableSpots > 0 && eligibleBookings.length > 0 ? (
                    <Button
                      onClick={() => handleMakeReservation(slot)}
                      className="w-full"
                      disabled={availableSpots === 0}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Make Reservation
                    </Button>
                  ) : availableSpots === 0 ? (
                    <div className="text-center text-gray-500">
                      <p className="text-sm">Fully Booked</p>
                    </div>
                  ) : (
                    <div className="text-center text-gray-500">
                      <p className="text-sm">No eligible guests</p>
                    </div>
                  )}

                  {/* Current Reservations */}
                  {slot && slot.bookingIds.length > 0 && (
                    <div className="mt-4 pt-4 border-t">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">
                        Current Reservations
                      </h4>
                      <div className="space-y-1">
                        {slot.bookingIds.slice(0, 3).map((bookingId) => {
                          const booking = bookings.find(b => b.id === bookingId);
                          return booking ? (
                            <div key={bookingId} className="text-xs text-gray-600">
                              {booking.guest.firstName} {booking.guest.lastName} - Room {booking.room.number}
                            </div>
                          ) : null;
                        })}
                        {slot.bookingIds.length > 3 && (
                          <div className="text-xs text-gray-500">
                            +{slot.bookingIds.length - 3} more
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* No eligible bookings message */}
        {eligibleBookings.length === 0 && (
          <div className="text-center py-12">
            <Coffee className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-2">No guests eligible for breakfast on this date</p>
            <p className="text-sm text-gray-400">
              Only guests with breakfast-included rate plans can make reservations
            </p>
          </div>
        )}

        {/* Reservation Modal */}
        <ReservationModal
          isOpen={showReservationModal}
          onClose={() => {
            setShowReservationModal(false);
            setSelectedSlot(null);
          }}
          slot={selectedSlot}
          date={selectedDate}
          eligibleBookings={eligibleBookings}
          onSuccess={() => {
            setShowReservationModal(false);
            setSelectedSlot(null);
          }}
        />
      </div>
    </Layout>
  );
}

// Reservation Modal Component
function ReservationModal({ isOpen, onClose, slot, date, eligibleBookings, onSuccess }) {
  const [selectedBookingId, setSelectedBookingId] = useState('');
  const [guestCount, setGuestCount] = useState(1);
  const createReservationMutation = useCreateBreakfastReservation();
  const toast = useToast();

  const selectedBooking = eligibleBookings.find(b => b.id === selectedBookingId);
  const maxGuests = selectedBooking ? selectedBooking.room.capacity : 1;

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedBookingId || !slot) {
      toast.warning(
        'Please select a booking and ensure all fields are filled.',
        { 
          title: 'Missing Information',
          duration: 4000 
        }
      );
      return;
    }

    try {
      await createReservationMutation.mutateAsync({
        bookingId: selectedBookingId,
        slotId: slot.id,
        guests: parseInt(guestCount)
      });
      
      const guestName = selectedBooking ? 
        `${selectedBooking.guest.firstName} ${selectedBooking.guest.lastName}` : 
        'Guest';
      
      toast.success(
        `Breakfast reservation confirmed for ${guestName} (${guestCount} ${guestCount === 1 ? 'guest' : 'guests'})`,
        { 
          title: 'Reservation Confirmed',
          duration: 4000 
        }
      );
      
      onSuccess();
    } catch (error) {
      console.error('Error creating breakfast reservation:', error);
      toast.error(
        error.message || 'Failed to create breakfast reservation. Please try again.',
        { 
          title: 'Reservation Failed',
          duration: 6000 
        }
      );
    }
  };

  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Make Breakfast Reservation"
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {createReservationMutation.error && (
          <Alert
            type="error"
            message={createReservationMutation.error.message || 'Failed to create reservation'}
          />
        )}

        {/* Slot Info */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="font-medium text-gray-900 mb-2">
            {slot && getBreakfastSlotDisplay(slot.timeSlot)}
          </h4>
          <p className="text-sm text-gray-600">
            Date: {formatDate(date)}
          </p>
        </div>

        {/* Booking Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Booking *
          </label>
          <select
            value={selectedBookingId}
            onChange={(e) => setSelectedBookingId(e.target.value)}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            required
          >
            <option value="">Choose a booking...</option>
            {eligibleBookings.map((booking) => (
              <option key={booking.id} value={booking.id}>
                {booking.guest.firstName} {booking.guest.lastName} - Room {booking.room.number}
              </option>
            ))}
          </select>
        </div>

        {/* Guest Count */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Number of Guests *
          </label>
          <select
            value={guestCount}
            onChange={(e) => setGuestCount(e.target.value)}
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            required
          >
            {[...Array(maxGuests)].map((_, i) => (
              <option key={i + 1} value={i + 1}>
                {i + 1} guest{i > 0 ? 's' : ''}
              </option>
            ))}
          </select>
          <p className="mt-1 text-sm text-gray-500">
            Maximum {maxGuests} guests based on room capacity
          </p>
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-3">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button 
            type="submit" 
            loading={createReservationMutation.isPending}
            disabled={!selectedBookingId}
          >
            Make Reservation
          </Button>
        </div>
      </form>
    </Modal>
  );
}