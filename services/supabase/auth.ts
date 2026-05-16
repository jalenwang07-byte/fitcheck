import { supabase } from './client';
import { UserRow } from './types';

export async function signUp(email: string, password: string, username: string): Promise<UserRow> {
  const { data: authData, error: authError } = await supabase.auth.signUp({ email, password });
  if (authError) throw authError;
  if (!authData.user) throw new Error('No user returned from sign up');

  const { data, error } = await supabase
    .from('users')
    .insert({ id: authData.user.id, username })
    .select()
    .single();
  if (error) throw error;
  return data as UserRow;
}

export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getProfile(userId: string): Promise<UserRow | null> {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();
  if (error) return null;
  return data as UserRow;
}

export async function updateProfile(userId: string, updates: Partial<UserRow>): Promise<UserRow> {
  const { data, error } = await supabase
    .from('users')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();
  if (error) throw error;
  return data as UserRow;
}
