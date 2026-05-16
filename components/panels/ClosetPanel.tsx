import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { GarmentCard } from '../GarmentCard';
import { useWardrobeStore } from '../../stores/wardrobeStore';
import { useUserStore } from '../../stores/userStore';
import { GarmentCategory } from '../../services/supabase/types';
import { Colors } from '../../constants/colors';

const CATEGORIES: { key: GarmentCategory | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'top', label: 'Tops' },
  { key: 'bottom', label: 'Bottoms' },
  { key: 'shoes', label: 'Shoes' },
  { key: 'jacket', label: 'Jackets' },
  { key: 'accessory', label: 'Accessories' },
  { key: 'jewelry', label: 'Jewelry' },
];

export function ClosetPanel() {
  const router = useRouter();
  const { user } = useUserStore();
  const { garments, fetchGarments, error } = useWardrobeStore();
  const [activeCategory, setActiveCategory] = useState<GarmentCategory | 'all'>('all');

  useEffect(() => {
    if (user) fetchGarments(user.id);
  }, [user]);

  const filtered = activeCategory === 'all' ? garments : garments.filter((g) => g.category === activeCategory);

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Closet</Text>
        <Pressable style={styles.addBtn} onPress={() => router.push('/add-garment' as any)}>
          <Ionicons name="add" size={22} color={Colors.white} />
        </Pressable>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.cats} contentContainerStyle={styles.catsContent}>
        {CATEGORIES.map((cat) => (
          <Pressable
            key={cat.key}
            style={[styles.cat, activeCategory === cat.key && styles.catActive]}
            onPress={() => setActiveCategory(cat.key)}
          >
            <Text style={[styles.catText, activeCategory === cat.key && styles.catTextActive]}>{cat.label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <FlatList
        data={filtered}
        numColumns={2}
        columnWrapperStyle={styles.row}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.grid}
        renderItem={({ item }) => <GarmentCard garment={item} />}
        ListEmptyComponent={
          error ? (
            <Text style={styles.errorText}>{error}</Text>
          ) : (
            <Text style={styles.empty}>No items yet. Tap + to add.</Text>
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12 },
  title: { fontSize: 22, fontWeight: '800', color: Colors.black },
  addBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.black, alignItems: 'center', justifyContent: 'center' },
  cats: { maxHeight: 44 },
  catsContent: { paddingHorizontal: 20, gap: 8, alignItems: 'center' },
  cat: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5, borderColor: Colors.gray200 },
  catActive: { backgroundColor: Colors.black, borderColor: Colors.black },
  catText: { fontSize: 13, fontWeight: '600', color: Colors.black },
  catTextActive: { color: Colors.white },
  grid: { padding: 16 },
  row: { justifyContent: 'space-between' },
  empty: { textAlign: 'center', color: Colors.gray400, marginTop: 60 },
  errorText: { textAlign: 'center', color: Colors.error, marginTop: 60 },
});
