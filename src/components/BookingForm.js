// Booking form component
'use client';

import { useState } from 'react';
import { useCreateBooking, useBookings } from '@/hooks/useApi';
import { useToast } from '@/components/ui/Toast';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Alert from '@/components/ui/Alert';
import { validateBooking, formatCurrency } from '@/lib/utils';
import { differenceInDays, format, addDays } from 'date-fns';

export default function BookingForm({ rooms = [], ratePlans = [], onSuccess, onCancel, editingBooking = null }) {
  const createBookingMutation = useCreateBooking();
  const { data: bookingsData } = useBookings();
  const toast = useToast();
  
  const existingBookings = bookingsData?.data || [];
  
  const [formData, setFormData] = useState({
    guestFirstName: editingBooking?.guest.firstName || '',
    guestLastName: editingBooking?.guest.lastName || '',
    guestEmail: editingBooking?.guest.email || '',
    guestPhone: editingBooking?.guest.phone || '',
    roomId: editingBooking?.room.id || '',
    ratePlanId: editingBooking?.ratePlan.id || '',
    checkInDate: editingBooking?.checkInDate || format(new Date(), 'yyyy-MM-dd'),
    checkOutDate: editingBooking?.checkOutDate || format(addDays(new Date(), 1), 'yyyy-MM-dd')
  });

  const [errors, setErrors] = useState({});
  const [calculatedAmount, setCalculatedAmount] = useState(0);

  // Calculate amount when relevant fields change
  const calculateAmount = () => {
    if (formData.roomId && formData.ratePlanId && formData.checkInDate && formData.checkOutDate) {
      const room = rooms.find(r => r.id === formData.roomId);
      const ratePlan = ratePlans.find(rp => rp.id === formData.ratePlanId);
      
      if (room && ratePlan) {
        const nights = differenceInDays(new Date(formData.checkOutDate), new Date(formData.checkInDate));
        if (nights > 0) {
          const baseAmount = room.baseRate * nights;
          const totalAmount = baseAmount * ratePlan.rate;
          setCalculatedAmount(totalAmount);
          return;
        }
      }
    }
    setCalculatedAmount(0);
  };

  // Update form data and recalculate amount
  const updateFormData = (key, value) => {
    const newFormData = { ...formData, [key]: value };
    setFormData(newFormData);
    
    // Clear specific field error
    if (errors[key]) {
      setErrors(prev => ({ ...prev, [key]: undefined }));
    }
    
    // Recalculate amount
    if (['roomId', 'ratePlanId', 'checkInDate', 'checkOutDate'].includes(key)) {
      setTimeout(() => calculateAmount(), 0);
    }
  };

  // Calculate amount on mount and when dependencies change
  useState(() => {
    calculateAmount();
  }, [formData.roomId, formData.ratePlanId, formData.checkInDate, formData.checkOutDate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form
    const validation = validateBooking(formData, existingBookings);
    setErrors(validation.errors);
    
    if (!validation.isValid) {
      // Show specific error message for room availability
      const errorMessage = validation.errors.roomId || 'Please fix the form errors before submitting.';
      toast.warning(
        errorMessage,
        { 
          title: 'Form Validation Failed',
          duration: 4000 
        }
      );
      return;
    }

    try {
      const result = await createBookingMutation.mutateAsync(formData);
      toast.success(
        `Booking created successfully for ${formData.guestFirstName} ${formData.guestLastName}!`,
        { 
          title: 'Booking Created',
          duration: 4000 
        }
      );
      onSuccess?.();
    } catch (error) {
      console.error('Error creating booking:', error);
      toast.error(
        error.message || 'Failed to create booking. Please try again.',
        { 
          title: 'Booking Creation Failed',
          duration: 6000 
        }
      );
    }
  };

  const roomOptions = rooms.map(room => ({
    value: room.id,
    label: `Room ${room.number} - ${room.type} (${formatCurrency(room.baseRate)}/night)`
  }));

  const ratePlanOptions = ratePlans.map(ratePlan => ({
    value: ratePlan.id,
    label: `${ratePlan.name} (${ratePlan.rate === 1 ? 'Standard rate' : `${ratePlan.rate > 1 ? '+' : ''}${((ratePlan.rate - 1) * 100).toFixed(0)}%`})`
  }));

  const nights = formData.checkInDate && formData.checkOutDate 
    ? differenceInDays(new Date(formData.checkOutDate), new Date(formData.checkInDate))
    : 0;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Display API errors */}
      {createBookingMutation.error && (
        <Alert
          type="error"
          message={createBookingMutation.error.message || 'Failed to create booking'}
        />
      )}

      {/* Guest Information */}
      <div>
        <h4 className="text-lg font-medium text-gray-900 mb-4">Guest Information</h4>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="First Name"
            required
            value={formData.guestFirstName}
            onChange={(e) => updateFormData('guestFirstName', e.target.value)}
            error={errors.guestFirstName}
          />
          <Input
            label="Last Name"
            required
            value={formData.guestLastName}
            onChange={(e) => updateFormData('guestLastName', e.target.value)}
            error={errors.guestLastName}
          />
          <Input
            label="Email"
            type="email"
            required
            value={formData.guestEmail}
            onChange={(e) => updateFormData('guestEmail', e.target.value)}
            error={errors.guestEmail}
          />
          <Input
            label="Phone"
            type="tel"
            required
            value={formData.guestPhone}
            onChange={(e) => updateFormData('guestPhone', e.target.value)}
            error={errors.guestPhone}
          />
        </div>
      </div>

      {/* Booking Details */}
      <div>
        <h4 className="text-lg font-medium text-gray-900 mb-4">Booking Details</h4>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            label="Room"
            required
            value={formData.roomId}
            onChange={(e) => updateFormData('roomId', e.target.value)}
            options={roomOptions}
            error={errors.roomId}
          />
          <Select
            label="Rate Plan"
            required
            value={formData.ratePlanId}
            onChange={(e) => updateFormData('ratePlanId', e.target.value)}
            options={ratePlanOptions}
            error={errors.ratePlanId}
          />
          <Input
            label="Check-in Date"
            type="date"
            required
            value={formData.checkInDate}
            onChange={(e) => updateFormData('checkInDate', e.target.value)}
            error={errors.checkInDate}
          />
          <Input
            label="Check-out Date"
            type="date"
            required
            value={formData.checkOutDate}
            onChange={(e) => updateFormData('checkOutDate', e.target.value)}
            error={errors.checkOutDate}
          />
        </div>
      </div>

      {/* Booking Summary */}
      {calculatedAmount > 0 && nights > 0 && (
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="text-lg font-medium text-gray-900 mb-2">Booking Summary</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Number of nights:</span>
              <span>{nights}</span>
            </div>
            <div className="flex justify-between">
              <span>Rate per night:</span>
              <span>{formatCurrency(calculatedAmount / nights)}</span>
            </div>
            <div className="border-t pt-2 flex justify-between font-medium">
              <span>Total Amount:</span>
              <span>{formatCurrency(calculatedAmount)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Form Actions */}
      <div className="flex justify-end space-x-3">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button 
          type="submit" 
          loading={createBookingMutation.isPending}
          disabled={calculatedAmount === 0}
        >
          Create Booking
        </Button>
      </div>
    </form>
  );
}