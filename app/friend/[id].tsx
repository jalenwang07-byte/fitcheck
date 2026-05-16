import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, Pressable, ActivityIndicator, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../services/supabase/client';
import { UserRow, OutfitRow } from '../../services/supabase/types';
import { useUserStore } from '../../stores/userStore';
import { sendFriendRequest } from '../../services/supabase/friends';
import { Colors } from '../../constants/colors';

export default function FriendProfileScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useUserStore();
  const [profile, setProfile] = useState<UserRow | null>(null);
  const [currentOutfit, setCurrentOutfit] = useState<OutfitRow | null>(null);
  const [savedOutfits, setSavedOutfits] = useState<OutfitRow[]>([]);
  const [requested, setRequested] = useState(false);

  useEffect(() => {
    if (id) loadProfile();
  }, [id]);

  async function loadProfile() {
    const { data: p } = await supabase.from('users').select('*').eq('id', id).single();
    if (p) setProfile(p as UserRow);

    const { data: outfits } = await supabase
      .from('outfits')
      .select('*')
      .eq('user_id', id)
      .order('created_at', { ascending: false });
    if (outfits) {
      const current = (outfits as OutfitRow[]).find((o) => o.is_current) ?? null;
      setCurrentOutfit(current);
      setSavedOutfits((outfits as OutfitRow[]).filter((o) => !o.is_current));
    }
  }

  async function handleAddFriend() {
    if (!user || !id) return;
    try {
      await sendFriendRequest(user.id, id);
      setRequested(true);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : '';
      if (msg.includes('duplicate') || msg.includes('unique') || msg.includes('already')) {
        setRequested(true);
      } else {
        Alert.alert('Error', 'Could not send friend request. Please try again.');
      }
    }
  }

  if (!profile) return (
    <SafeAreaView style={styles.safe}>
      <ActivityIndicator style={{ marginTop: 80 }} color={Colors.black} />
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.black} />
        </Pressable>
        <Text style={styles.username}>@{profile.username}</Text>
        {user?.id !== id && (
          <Pressable style={[styles.addBtn, requested && styles.addBtnDone]} onPress={handleAddFriend} disabled={requested}>
            <Text style={styles.addBtnText}>{requested ? 'Requested' : '+ Add'}</Text>
          </Pressable>
        )}
      </View>

      <ScrollView>
        <View style={styles.profileSection}>
          {profile.avatar_composite_url ? (
            <Image source={{ uri: profile.avatar_composite_url }} style={styles.avatar} resizeMode="contain" />
          ) : (
            <View style={styles.avatarPlaceholder} />
          )}
          <Text style={styles.displayName}>{profile.display_name ?? profile.username}</Text>
        </View>

        {currentOutfit && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Currently Wearing</Text>
            <Image source={{ uri: currentOutfit.try_on_image_url }} style={styles.outfitImage} resizeMode="cover" />
          </View>
        )}

        {savedOutfits.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Saved Outfits</Text>
            <View style={styles.outfitGrid}>
              {savedOutfits.map((outfit) => (
                <Image key={outfit.id} source={{ uri: outfit.try_on_image_url }} style={styles.outfitThumb} resizeMode="cover" />
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, gap: 12 },
  username: { flex: 1, fontSize: 17, fontWeight: '700', color: Colors.black },
  addBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: Colors.black },
  addBtnDone: { backgroundColor: Colors.gray200 },
  addBtnText: { color: Colors.white, fontWeight: '700', fontSize: 13 },
  profileSection: { alignItems: 'center', paddingVertical: 24, gap: 12 },
  avatar: { width: 160, height: 240, borderRadius: 20, backgroundColor: Colors.offWhite },
  avatarPlaceholder: { width: 160, height: 240, borderRadius: 20, backgroundColor: Colors.gray100 },
  displayName: { fontSize: 20, fontWeight: '700', color: Colors.black },
  section: { paddingHorizontal: 20, paddingBottom: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.black, marginBottom: 12 },
  outfitImage: { width: '100%', aspectRatio: 0.75, borderRadius: 16, backgroundColor: Colors.gray100 },
  outfitGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  outfitThumb: { width: '31%', aspectRatio: 0.75, borderRadius: 10, backgroundColor: Colors.gray100 },
});
