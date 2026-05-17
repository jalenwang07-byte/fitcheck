import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { supabase } from '../services/supabase/client';
import { useUserStore } from '../stores/userStore';

function AuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const segments = useSegments();
  const { user, loading, setUser, refreshProfile } = useUserStore();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        await refreshProfile(session.user.id);
      } else {
        setUser(null);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (loading) return;
    const inAuth = segments[0] === '(auth)';
    if (!user && !inAuth) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      router.replace('/(auth)/login' as any);
    } else if (user && !user.onboarding_complete && segments[1] !== 'onboarding') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      router.replace('/(auth)/onboarding/photos' as any);
    } else if (user && user.onboarding_complete && inAuth) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      router.replace('/main' as any);
    }
  }, [user, loading, segments]);

  return <>{children}</>;
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AuthGate>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="main" />
            <Stack.Screen name="add-garment" options={{ presentation: 'modal' }} />
            <Stack.Screen name="try-on" options={{ presentation: 'modal' }} />
            <Stack.Screen name="saved-outfits" />
            <Stack.Screen name="outfit/[id]" />
            <Stack.Screen name="friend/[id]" />
          </Stack>
        </AuthGate>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
