
import * as Linking from 'expo-linking';
import { supabase } from '@/services/supabase';

export interface RegisterData {
  fullName: string;
  email: string;
  password: string;
}

export async function registerStudent(data: RegisterData) {
  const redirectTo = Linking.createURL('auth/callback');

  const { data: result, error } = await supabase.auth.signUp({
    email: data.email.trim().toLowerCase(),
    password: data.password,
    options: {
      data: {
        full_name: data.fullName.trim(),
      },
      emailRedirectTo: redirectTo,
    },
  });

  if (error) {
    throw new Error(error.message);
  }

  return result;
}

export async function loginStudent(
  email: string,
  password: string
) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function logoutStudent() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error(error.message);
  }
}

export async function getCurrentSession() {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    throw new Error(error.message);
  }

  return data.session;
}
