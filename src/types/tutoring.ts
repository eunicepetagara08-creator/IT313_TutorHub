export type Category =
  | 'Programming'
  | 'Math'
  | 'Science'
  | 'Languages'
  | 'Business';

export type Day =
  | 'Mon'
  | 'Tue'
  | 'Wed'
  | 'Thu'
  | 'Fri'
  | 'Sat';

export interface TutorSession {
  id: string;
  subject: string;
  tutor: string;
  category: Category;
  description: string;
  day: Day;
  start_time: string;
  end_time: string;
  room: string;
  lat: number;
  lng: number;
  seats: number;
  color: string;
}