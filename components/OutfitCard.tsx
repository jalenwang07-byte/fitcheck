import React, { useState } from 'react';
import { View, Image, Text, StyleSheet, Pressable, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FeedItem } from '../services/supabase/types';
import { Colors } from '../constants/colors';

interface OutfitCardProps {
  item: FeedItem;
  currentUserId: string;
  onLike: () => void;
  onComment: (body: string) => void;
  onUserPress: () => void;
}

export function OutfitCard({ item, currentUserId, onLike, onComment, onUserPress }: OutfitCardProps) {
  const [commentText, setCommentText] = useState('');
  const [showCommentInput, setShowCommentInput] = useState(false);

  function submitComment() {
    if (!commentText.trim()) return;
    onComment(commentText.trim());
    setCommentText('');
    setShowCommentInput(false);
  }

  return (
    <View style={styles.card}>
      <Pressable style={styles.header} onPress={onUserPress}>
        {item.user.avatar_composite_url ? (
          <Image source={{ uri: item.user.avatar_composite_url }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarPlaceholder} />
        )}
        <View>
          <Text style={styles.username}>{item.user.username}</Text>
          <Text style={styles.displayName}>{item.user.display_name ?? ''}</Text>
        </View>
      </Pressable>

      {item.currentOutfit ? (
        <Image
          source={{ uri: item.currentOutfit.try_on_image_url }}
          style={styles.outfitImage}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.noOutfit}>
          <Text style={styles.noOutfitText}>No outfit set</Text>
        </View>
      )}

      <View style={styles.actions}>
        <Pressable style={styles.actionBtn} onPress={onLike}>
          <Ionicons
            name={item.hasLiked ? 'heart' : 'heart-outline'}
            size={24}
            color={item.hasLiked ? Colors.error : Colors.black}
          />
          <Text style={styles.count}>{item.likeCount}</Text>
        </Pressable>
        <Pressable style={styles.actionBtn} onPress={() => setShowCommentInput(!showCommentInput)}>
          <Ionicons name="chatbubble-outline" size={22} color={Colors.black} />
          <Text style={styles.count}>{item.commentCount}</Text>
        </Pressable>
      </View>

      {showCommentInput && (
        <View style={styles.commentRow}>
          <TextInput
            style={styles.commentInput}
            placeholder="Add a comment..."
            placeholderTextColor={Colors.gray400}
            value={commentText}
            onChangeText={setCommentText}
            onSubmitEditing={submitComment}
            returnKeyType="send"
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: Colors.white, marginBottom: 1 },
  header: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 10 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.gray100 },
  avatarPlaceholder: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.gray100 },
  username: { fontWeight: '700', fontSize: 14, color: Colors.black },
  displayName: { fontSize: 12, color: Colors.gray400 },
  outfitImage: { width: '100%', aspectRatio: 0.85, backgroundColor: Colors.gray100 },
  noOutfit: { height: 200, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.offWhite },
  noOutfitText: { color: Colors.gray400 },
  actions: { flexDirection: 'row', paddingHorizontal: 14, paddingVertical: 10, gap: 16 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  count: { fontSize: 13, fontWeight: '600', color: Colors.black },
  commentRow: { paddingHorizontal: 14, paddingBottom: 12 },
  commentInput: {
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.offWhite,
    paddingHorizontal: 16,
    fontSize: 14,
    color: Colors.black,
  },
});
