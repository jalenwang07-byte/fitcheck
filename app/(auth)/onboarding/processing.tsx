import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Image, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../../components/ui/Button';
import { useAvatar } from '../../../hooks/useAvatar';
import { Colors } from '../../../constants/colors';
import { useUserStore } from '../../../stores/userStore';

const STEPS = ['Removing backgrounds…', 'Estimating body proportions…', 'Generating your avatar…', 'Done!'];

export default function ProcessingScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ photoUris: string; heightCm: string; weightKg: string; bodyType: string }>();
  const { buildAvatar, processing, error } = useAvatar();
  const { user, updateProfile } = useUserStore();
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [stepIndex, setStepIndex] = useState(0);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    startBuild();
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  async function startBuild() {
    const photoUris: string[] = JSON.parse(params.photoUris ?? '[]');
    const heightCm = parseFloat(params.heightCm ?? '170');
    const weightKg = parseFloat(params.weightKg ?? '70');

    intervalRef.current = setInterval(() => {
      setStepIndex((i) => Math.min(i + 1, STEPS.length - 2));
    }, 1200);

    try {
      const uri = await buildAvatar({ photoUris, heightCm, weightKg, bodyType: params.bodyType || undefined });
      if (intervalRef.current) clearInterval(intervalRef.current);
      setStepIndex(STEPS.length - 1);
      setAvatarUri(uri);
    } catch {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Building your avatar</Text>

        {avatarUri ? (
          <>
            <Image source={{ uri: avatarUri }} style={styles.preview} resizeMode="contain" />
            <Text style={styles.ready}>Your avatar is ready!</Text>
            <Button label="Let's Go" onPress={() => router.replace('/main' as any)} />
          </>
        ) : (
          <View style={styles.progressBox}>
            <ActivityIndicator size="large" color={Colors.black} />
            <Text style={styles.step}>{STEPS[stepIndex]}</Text>
            {error ? (
              <View style={{ alignItems: 'center', gap: 16, marginTop: 24 }}>
                <Text style={{ color: Colors.error, textAlign: 'center', fontSize: 14 }}>{error}</Text>
                <Button label="Try Again" onPress={startBuild} />
                <Button label="Continue Without Avatar" variant="outline" onPress={async () => {
                  if (user) {
                    await updateProfile({ onboarding_complete: true });
                  }
                  router.replace('/main' as any);
                }} />
              </View>
            ) : null}
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  container: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center', gap: 28 },
  title: { fontSize: 28, fontWeight: '800', color: Colors.black },
  progressBox: { alignItems: 'center', gap: 20 },
  step: { fontSize: 16, color: Colors.gray600 },
  preview: { width: '75%', aspectRatio: 0.6, borderRadius: 20 },
  ready: { fontSize: 18, fontWeight: '700', color: Colors.black },
  error: { color: Colors.error, fontSize: 13 },
});
