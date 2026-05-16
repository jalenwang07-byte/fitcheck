import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, Pressable } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useWardrobe } from '../hooks/useWardrobe';
import { GarmentCategory } from '../services/supabase/types';
import { Colors } from '../constants/colors';

const CATEGORIES: GarmentCategory[] = ['top', 'bottom', 'shoes', 'jacket', 'accessory', 'jewelry'];

export default function AddGarmentScreen() {
  const router = useRouter();
  const { uploadGarment, processing } = useWardrobe();
  const [name, setName] = useState('');
  const [category, setCategory] = useState<GarmentCategory>('top');
  const [size, setSize] = useState('');
  const [frontUri, setFrontUri] = useState<string | null>(null);
  const [backUri, setBackUri] = useState<string | null>(null);
  const [error, setError] = useState('');

  async function pickImage(slot: 'front' | 'back') {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.9,
    });
    if (!result.canceled) {
      if (slot === 'front') setFrontUri(result.assets[0].uri);
      else setBackUri(result.assets[0].uri);
    }
  }

  async function handleUpload() {
    if (!frontUri || !name.trim()) { setError('Name and front image required'); return; }
    setError('');
    try {
      await uploadGarment({ name: name.trim(), category, frontUri, backUri: backUri ?? undefined, size: size.trim() || undefined });
      router.back();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Upload failed');
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>Add Item</Text>
          <Pressable onPress={() => router.back()}>
            <Ionicons name="close" size={24} color={Colors.black} />
          </Pressable>
        </View>

        <View style={styles.imageRow}>
          <Pressable style={styles.imageSlot} onPress={() => pickImage('front')}>
            {frontUri ? <Image source={{ uri: frontUri }} style={styles.image} /> : (
              <View style={styles.imagePlaceholder}>
                <Ionicons name="camera-outline" size={28} color={Colors.gray400} />
                <Text style={styles.imageLabel}>Front *</Text>
              </View>
            )}
          </Pressable>
          <Pressable style={styles.imageSlot} onPress={() => pickImage('back')}>
            {backUri ? <Image source={{ uri: backUri }} style={styles.image} /> : (
              <View style={styles.imagePlaceholder}>
                <Ionicons name="camera-outline" size={28} color={Colors.gray400} />
                <Text style={styles.imageLabel}>Back</Text>
              </View>
            )}
          </Pressable>
        </View>

        <Input label="Name" value={name} onChangeText={setName} placeholder="White tee, Air Force 1s…" />

        <Text style={styles.sectionLabel}>Category</Text>
        <View style={styles.categories}>
          {CATEGORIES.map((cat) => (
            <Pressable key={cat} style={[styles.chip, category === cat && styles.chipActive]} onPress={() => setCategory(cat)}>
              <Text style={[styles.chipText, category === cat && styles.chipTextActive]}>{cat}</Text>
            </Pressable>
          ))}
        </View>

        <Input label="Size (optional)" value={size} onChangeText={setSize} placeholder="M, 10, One size…" />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Button label="Add to Closet" onPress={handleUpload} loading={processing} disabled={!frontUri || !name.trim()} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  scroll: { padding: 24, gap: 18 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 22, fontWeight: '800', color: Colors.black },
  imageRow: { flexDirection: 'row', gap: 12 },
  imageSlot: { flex: 1, borderRadius: 16, overflow: 'hidden' },
  image: { width: '100%', aspectRatio: 0.75 },
  imagePlaceholder: { width: '100%', aspectRatio: 0.75, backgroundColor: Colors.offWhite, borderRadius: 16, borderWidth: 1.5, borderStyle: 'dashed', borderColor: Colors.gray200, alignItems: 'center', justifyContent: 'center', gap: 6 },
  imageLabel: { fontSize: 12, color: Colors.gray400, fontWeight: '600' },
  sectionLabel: { fontSize: 12, fontWeight: '600', color: Colors.gray600, textTransform: 'uppercase', letterSpacing: 0.5 },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5, borderColor: Colors.gray200 },
  chipActive: { backgroundColor: Colors.black, borderColor: Colors.black },
  chipText: { fontSize: 13, fontWeight: '600', color: Colors.black },
  chipTextActive: { color: Colors.white },
  error: { color: Colors.error, fontSize: 13, textAlign: 'center' },
});
