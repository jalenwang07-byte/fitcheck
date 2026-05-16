import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Image, Pressable, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useOutfitStore } from '../stores/outfitStore';
import { useUserStore } from '../stores/userStore';
import { Colors } from '../constants/colors';

export default function SavedOutfitsScreen() {
  const router = useRouter();
  const { user } = useUserStore();
  const { outfits, fetchOutfits, loading } = useOutfitStore();

  useEffect(() => {
    if (user) fetchOutfits(user.id);
  }, [user, fetchOutfits]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.black} />
        </Pressable>
        <Text style={styles.title}>Saved Outfits</Text>
        <View style={{ width: 24 }} />
      </View>

      {loading && <ActivityIndicator style={{ marginTop: 40 }} color={Colors.black} />}
      <FlatList
        data={outfits}
        numColumns={2}
        columnWrapperStyle={styles.row}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.grid}
        renderItem={({ item }) => (
          <Pressable style={styles.card} onPress={() => router.push(`/outfit/${item.id}` as any)}>
            <Image source={{ uri: item.try_on_image_url }} style={styles.image} resizeMode="cover" />
            {item.is_current && <View style={styles.currentBadge}><Text style={styles.currentText}>Current</Text></View>}
            <Text style={styles.name} numberOfLines={1}>{item.name ?? 'Untitled'}</Text>
          </Pressable>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No saved outfits yet.</Text>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20 },
  title: { fontSize: 20, fontWeight: '800', color: Colors.black },
  grid: { padding: 16 },
  row: { justifyContent: 'space-between' },
  card: { width: '47%', marginBottom: 14 },
  image: { width: '100%', aspectRatio: 0.75, borderRadius: 16, backgroundColor: Colors.gray100 },
  name: { fontSize: 12, fontWeight: '600', color: Colors.black, marginTop: 6 },
  currentBadge: { position: 'absolute', top: 8, right: 8, backgroundColor: Colors.black, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  currentText: { color: Colors.white, fontSize: 10, fontWeight: '700' },
  empty: { textAlign: 'center', color: Colors.gray400, marginTop: 60 },
});
