// Custom hooks for API interactions using React Query
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

// API base functions
const api = {
  // Bookings
  getBookings: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const response = await fetch(`/api/bookings${query ? `?${query}` : ''}`);
    if (!response.ok) throw new Error('Failed to fetch bookings');
    return response.json();
  },

  getBooking: async (id) => {
    const response = await fetch(`/api/bookings/${id}`);
    if (!response.ok) throw new Error('Failed to fetch booking');
    return response.json();
  },

  createBooking: async (data) => {
    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      // If we have validation errors, throw the first room availability error or the main message
      if (errorData.errors && errorData.errors.roomId) {
        throw new Error(errorData.errors.roomId);
      }
      throw new Error(errorData.message || 'Failed to create booking');
    }
    
    return response.json();
  },

  updateBooking: async ({ id, data }) => {
    const response = await fetch(`/api/bookings/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to update booking');
    }
    
    return response.json();
  },

  cancelBooking: async (id) => {
    const response = await fetch(`/api/bookings/${id}`, {
      method: 'DELETE'
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to cancel booking');
    }
    
    return response.json();
  },

  checkIn: async (id) => {
    const response = await fetch(`/api/bookings/${id}/check-in`, {
      method: 'POST'
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Failed to check in (${response.status})`);
    }
    return response.json();
  },

  checkOut: async (id) => {
    const response = await fetch(`/api/bookings/${id}/check-out`, {
      method: 'POST'
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Failed to check out (${response.status})`);
    }
    return response.json();
  },

  // Rooms
  getRooms: async () => {
    const response = await fetch('/api/rooms');
    if (!response.ok) throw new Error('Failed to fetch rooms');
    return response.json();
  },

  // Rate Plans
  getRatePlans: async () => {
    const response = await fetch('/api/rate-plans');
    if (!response.ok) throw new Error('Failed to fetch rate plans');
    return response.json();
  },

  // Invoices
  getInvoices: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const response = await fetch(`/api/invoices${query ? `?${query}` : ''}`);
    if (!response.ok) throw new Error('Failed to fetch invoices');
    return response.json();
  },

  // Breakfast
  getBreakfastSlots: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const response = await fetch(`/api/breakfast${query ? `?${query}` : ''}`);
    if (!response.ok) throw new Error('Failed to fetch breakfast slots');
    return response.json();
  },

  createBreakfastReservation: async (data) => {
    const response = await fetch('/api/breakfast', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Failed to create breakfast reservation');
    return response.json();
  }
};

// Query Keys
export const queryKeys = {
  bookings: (params) => ['bookings', params],
  booking: (id) => ['booking', id],
  rooms: () => ['rooms'],
  ratePlans: () => ['rate-plans'],
  invoices: (params) => ['invoices', params],
  breakfastSlots: (params) => ['breakfast-slots', params]
};

// Bookings Hooks
export function useBookings(params = {}) {
  return useQuery({
    queryKey: queryKeys.bookings(params),
    queryFn: () => api.getBookings(params)
  });
}

export function useBooking(id) {
  return useQuery({
    queryKey: queryKeys.booking(id),
    queryFn: () => api.getBooking(id),
    enabled: !!id
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: api.createBooking,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    }
  });
}

export function useUpdateBooking() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: api.updateBooking,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.booking(variables.id) });
    }
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: api.cancelBooking,
    onSuccess: (data, bookingId) => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.booking(bookingId) });
    }
  });
}

export function useCheckIn() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: api.checkIn,
    onSuccess: (data, bookingId) => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.booking(bookingId) });
    }
  });
}

export function useCheckOut() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: api.checkOut,
    onSuccess: (data, bookingId) => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.booking(bookingId) });
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
    }
  });
}

// Rooms Hooks
export function useRooms() {
  return useQuery({
    queryKey: queryKeys.rooms(),
    queryFn: api.getRooms
  });
}

// Rate Plans Hooks
export function useRatePlans() {
  return useQuery({
    queryKey: queryKeys.ratePlans(),
    queryFn: api.getRatePlans
  });
}

// Invoices Hooks
export function useInvoices(params = {}) {
  return useQuery({
    queryKey: queryKeys.invoices(params),
    queryFn: () => api.getInvoices(params)
  });
}

// Breakfast Hooks
export function useBreakfastSlots(params = {}) {
  return useQuery({
    queryKey: queryKeys.breakfastSlots(params),
    queryFn: () => api.getBreakfastSlots(params)
  });
}

export function useCreateBreakfastReservation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: api.createBreakfastReservation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['breakfast-slots'] });
    }
  });
}