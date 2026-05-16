import { getProfile, updateProfile } from '../../../services/supabase/auth';
import { supabase } from '../../../services/supabase/client';

jest.mock('../../../services/supabase/client', () => ({
  supabase: {
    from: jest.fn(),
    auth: {
      signInWithPassword: jest.fn(),
      signOut: jest.fn(),
      signUp: jest.fn(),
    },
  },
}));

const mockSupabase = supabase as jest.Mocked<typeof supabase>;

describe('getProfile', () => {
  it('returns user row when found', async () => {
    const mockUser = { id: 'user-1', username: 'alice', onboarding_complete: false };
    (mockSupabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnValue({
        eq: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({ data: mockUser, error: null }),
        }),
      }),
    });

    const result = await getProfile('user-1');
    expect(result).toEqual(mockUser);
  });

  it('returns null on error', async () => {
    (mockSupabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnValue({
        eq: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({ data: null, error: new Error('not found') }),
        }),
      }),
    });

    const result = await getProfile('user-1');
    expect(result).toBeNull();
  });
});
