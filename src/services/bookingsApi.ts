
import { supabase } from '@/services/supabase';

export interface CreateBookingData {
  sessionId: string;
  studentId: string;
  topic: string;
}

export interface Booking {
  id: number;
  user_id: string;
  session_id: string;
  student_id: string;
  topic: string;
  checked_in: boolean;
  created_at: string;
}

export async function getBookings(): Promise<Booking[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as Booking[];
}

export async function createBooking(
  booking: CreateBookingData
): Promise<Booking> {
  const { data, error } = await supabase
    .from('bookings')
    .insert({
      session_id: booking.sessionId,
      student_id: booking.studentId,
      topic: booking.topic.trim(),
    })
    .select()
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error(
        'You have already booked this tutoring session.'
      );
    }

    throw new Error(error.message);
  }

  return data as Booking;
}

export async function cancelBooking(
  bookingId: number
): Promise<void> {
  const { error } = await supabase
    .from('bookings')
    .delete()
    .eq('id', bookingId);

  if (error) {
    throw new Error(error.message);
  }
}

/**
 * Updates a booking after the student passes
 * the GPS distance verification in the app.
 */
export async function checkInBooking(
  bookingId: number
): Promise<void> {
  const { error } = await supabase
    .from('bookings')
    .update({ checked_in: true })
    .eq('id', bookingId);

  if (error) {
    throw new Error(error.message);
  }
}
