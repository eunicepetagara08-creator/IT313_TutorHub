
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import {
  getBookings,
  createBooking,
  cancelBooking,
  checkInBooking,
  type CreateBookingData,
} from '@/services/bookingsApi';

export function useBookings() {
  return useQuery({
    queryKey: ['bookings'],
    queryFn: getBookings,
    staleTime: 60 * 1000,
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (booking: CreateBookingData) =>
      createBooking(booking),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['bookings'],
      });
    },
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookingId: number) =>
      cancelBooking(bookingId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['bookings'],
      });
    },
  });
}

export function useCheckInBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookingId: number) =>
      checkInBooking(bookingId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['bookings'],
      });
    },
  });
}
