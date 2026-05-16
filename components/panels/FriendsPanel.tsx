import React, { useEffect } from 'react';
import { Alert, View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { OutfitCard } from '../OutfitCard';
import { useFriendsStore } from '../../stores/friendsStore';
import { useUserStore } from '../../stores/userStore';
import { addComment } from '../../services/supabase/friends';
import { Colors } from '../../constants/colors';

export function FriendsPanel() {
  const router = useRouter();
  const { user } = useUserStore();
  const { feed, loading, fetchFeed, toggleLike } = useFriendsStore();

  useEffect(() => {
    if (user) fetchFeed(user.id);
  }, [user]);

  async function handleComment(outfitId: string, body: string) {
    if (!user) return;
    await addComment(outfitId, user.id, body);
  }

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Friends</Text>
        <Pressable onPress={() => Alert.alert('Add Friends', 'Search by username coming soon.')}>
          <Ionicons name="person-add-outline" size={22} color={Colors.black} />
        </Pressable>
      </View>

      <FlatList
        data={feed}
        keyExtractor={(item) => item.user.id}
        renderItem={({ item }) => (
          <OutfitCard
            item={item}
            currentUserId={user?.id ?? ''}
            onLike={() => {
              if (item.currentOutfit && user) {
                toggleLike(item.currentOutfit.id, user.id, item.hasLiked);
              }
            }}
            onComment={(body) => {
              if (item.currentOutfit) handleComment(item.currentOutfit.id, body);
            }}
            onUserPress={() => router.push(`/friend/${item.user.id}` as any)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>{loading ? 'Loading…' : 'Add friends to see their fits.'}</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.offWhite },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, backgroundColor: Colors.white },
  title: { fontSize: 22, fontWeight: '800', color: Colors.black },
  empty: { flex: 1, alignItems: 'center', paddingTop: 80 },
  emptyText: { color: Colors.gray400, fontSize: 15 },
});
