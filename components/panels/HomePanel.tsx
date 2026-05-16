import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AvatarCanvas } from '../AvatarCanvas';
import { useUserStore } from '../../stores/userStore';
import { useOutfitStore } from '../../stores/outfitStore';
import { Colors } from '../../constants/colors';

export function HomePanel() {
  const router = useRouter();
  const { user } = useUserStore();
  const { currentOutfit, fetchCurrentOutfit } = useOutfitStore();

  useEffect(() => {
    if (user) fetchCurrentOutfit(user.id);
  }, [user]);

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.logo}>FitCheck</Text>
        <Pressable onPress={() => router.push('/saved-outfits' as any)}>
          <Text style={styles.savedLink}>Saved</Text>
        </Pressable>
      </View>
      <AvatarCanvas
        avatarUri={user?.avatar_composite_url ?? null}
        outfitUri={currentOutfit?.try_on_image_url ?? null}
        onTryOnPress={() => router.push('/try-on' as any)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12 },
  logo: { fontSize: 22, fontWeight: '800', letterSpacing: -0.5, color: Colors.black },
  savedLink: { fontSize: 14, fontWeight: '600', color: Colors.gray400 },
});
