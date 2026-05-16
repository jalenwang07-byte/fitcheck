import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Image, Pressable, ActivityIndicator, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { GarmentCard } from '../components/GarmentCard';
import { Button } from '../components/ui/Button';
import { useWardrobeStore } from '../stores/wardrobeStore';
import { useUserStore } from '../stores/userStore';
import { useTryOn } from '../hooks/useTryOn';
import { GarmentRow } from '../services/supabase/types';
import { Colors } from '../constants/colors';

export default function TryOnScreen() {
  const router = useRouter();
  const { user } = useUserStore();
  const { garments, fetchGarments } = useWardrobeStore();
  const { generate, saveAndSetCurrent, saveOnly, generating, resultUri, error } = useTryOn();
  const [selected, setSelected] = useState<GarmentRow[]>([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (user) fetchGarments(user.id);
  }, [user, fetchGarments]);

  function toggleSelect(garment: GarmentRow) {
    setSelected((prev) =>
      prev.find((g) => g.id === garment.id)
        ? prev.filter((g) => g.id !== garment.id)
        : [...prev, garment]
    );
  }

  async function handleGenerate() {
    try {
      await generate(selected);
    } catch {
      // error already set in useTryOn state
    }
  }

  async function handleSetCurrent() {
    if (!resultUri) return;
    await saveAndSetCurrent(resultUri, selected.map((g) => g.id));
    setSaved(true);
  }

  async function handleSaveOutfit() {
    if (!resultUri) return;
    await saveOnly(resultUri, selected.map((g) => g.id), 'My Outfit');
    router.back();
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Try On</Text>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="close" size={24} color={Colors.black} />
        </Pressable>
      </View>

      {resultUri ? (
        <ScrollView contentContainerStyle={styles.resultContainer}>
          <Image source={{ uri: resultUri }} style={styles.resultImage} resizeMode="contain" />
          <View style={styles.resultActions}>
            {!saved && <Button label="Set as Current Look" onPress={handleSetCurrent} />}
            <Button label="Save Outfit" onPress={handleSaveOutfit} variant="outline" />
            <Pressable onPress={() => router.back()}>
              <Text style={styles.discardLink}>Discard</Text>
            </Pressable>
          </View>
        </ScrollView>
      ) : (
        <>
          <Text style={styles.subtitle}>Select items to try on</Text>
          <FlatList
            data={garments}
            numColumns={2}
            columnWrapperStyle={styles.row}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.grid}
            renderItem={({ item }) => (
              <GarmentCard
                garment={item}
                selected={!!selected.find((g) => g.id === item.id)}
                onPress={() => toggleSelect(item)}
              />
            )}
          />
          <View style={styles.footer}>
            {generating ? (
              <View style={styles.generating}>
                <ActivityIndicator color={Colors.black} />
                <Text style={styles.generatingText}>Generating your look…</Text>
              </View>
            ) : (
              <Button label={`Generate Try-On (${selected.length} items)`} onPress={handleGenerate} disabled={selected.length === 0} />
            )}
            {error ? <Text style={styles.error}>{error}</Text> : null}
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
  title: { fontSize: 22, fontWeight: '800', color: Colors.black },
  subtitle: { fontSize: 14, color: Colors.gray400, paddingHorizontal: 20, marginBottom: 8 },
  grid: { padding: 16 },
  row: { justifyContent: 'space-between' },
  footer: { padding: 20, gap: 10 },
  generating: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, height: 52 },
  generatingText: { fontSize: 15, color: Colors.gray600 },
  error: { color: Colors.error, fontSize: 13, textAlign: 'center' },
  resultContainer: { padding: 20, gap: 20 },
  resultImage: { width: '100%', aspectRatio: 0.65, borderRadius: 20, backgroundColor: Colors.offWhite },
  resultActions: { gap: 12 },
  discardLink: { textAlign: 'center', color: Colors.gray400, fontSize: 14, paddingVertical: 8 },
});
