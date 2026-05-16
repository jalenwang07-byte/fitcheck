import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, Pressable, Share, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../../components/ui/Button';
import { GarmentCard } from '../../components/GarmentCard';
import { useOutfitStore } from '../../stores/outfitStore';
import { useWardrobeStore } from '../../stores/wardrobeStore';
import { useUserStore } from '../../stores/userStore';
import { Colors } from '../../constants/colors';

export default function OutfitDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { outfits, setCurrentOutfit, removeOutfit, fetchOutfits } = useOutfitStore();
  const { garments, fetchGarments } = useWardrobeStore();
  const { user } = useUserStore();

  const outfit = outfits.find((o) => o.id === id);

  useEffect(() => {
    if (user) {
      fetchGarments(user.id);
      fetchOutfits(user.id);
    }
  }, [user, fetchGarments, fetchOutfits]);

  if (!outfit) return null;

  const outfitGarments = garments.filter((g) => outfit.garment_ids.includes(g.id));

  async function handleShare() {
    if (!outfit) return;
    await Share.share({ url: outfit.try_on_image_url, message: 'Check out my outfit on FitCheck!' });
  }

  async function handleSetCurrent() {
    if (!user || !outfit) return;
    try {
      await setCurrentOutfit(user.id, outfit.id);
    } catch {
      Alert.alert('Error', 'Failed to update current look. Please try again.');
    }
  }

  async function handleDelete() {
    if (!outfit) return;
    Alert.alert('Delete Outfit', 'Are you sure? This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await removeOutfit(outfit.id);
            router.back();
          } catch {
            Alert.alert('Error', 'Failed to delete outfit. Please try again.');
          }
        }
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.black} />
        </Pressable>
        <Text style={styles.title}>{outfit.name ?? 'Outfit'}</Text>
        <Pressable onPress={handleShare}>
          <Ionicons name="share-outline" size={24} color={Colors.black} />
        </Pressable>
      </View>

      <ScrollView>
        <Image source={{ uri: outfit.try_on_image_url }} style={styles.hero} resizeMode="contain" />

        <View style={styles.actions}>
          {!outfit.is_current && <Button label="Set as Current Look" onPress={handleSetCurrent} />}
          <Button label="Delete" onPress={handleDelete} variant="outline" />
        </View>

        {outfitGarments.length > 0 && (
          <View style={styles.items}>
            <Text style={styles.itemsTitle}>Items in this outfit</Text>
            <View style={styles.itemsGrid}>
              {outfitGarments.map((g) => <GarmentCard key={g.id} garment={g} />)}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20 },
  title: { fontSize: 18, fontWeight: '700', color: Colors.black },
  hero: { width: '100%', aspectRatio: 0.65, backgroundColor: Colors.offWhite },
  actions: { padding: 20, gap: 12 },
  items: { paddingHorizontal: 20, paddingBottom: 32 },
  itemsTitle: { fontSize: 16, fontWeight: '700', color: Colors.black, marginBottom: 14 },
  itemsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
});
