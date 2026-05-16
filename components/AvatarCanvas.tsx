import React from 'react';
import { View, Image, StyleSheet, Text, Pressable } from 'react-native';
import { Colors } from '../constants/colors';

interface AvatarCanvasProps {
  avatarUri: string | null;
  outfitUri: string | null;
  onTryOnPress?: () => void;
}

export function AvatarCanvas({ avatarUri, outfitUri, onTryOnPress }: AvatarCanvasProps) {
  const displayUri = outfitUri ?? avatarUri;

  return (
    <View style={styles.container}>
      {displayUri ? (
        <Image source={{ uri: displayUri }} style={styles.avatar} resizeMode="contain" />
      ) : (
        <View style={styles.placeholder}>
          <Text style={styles.placeholderText}>No avatar yet</Text>
        </View>
      )}
      {onTryOnPress && (
        <Pressable style={styles.tryOnBtn} onPress={onTryOnPress}>
          <Text style={styles.tryOnLabel}>Try On</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  avatar: { width: '100%', height: '100%' },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.offWhite,
    borderRadius: 24,
    width: '80%',
  },
  placeholderText: { color: Colors.gray400, fontSize: 15 },
  tryOnBtn: {
    position: 'absolute',
    bottom: 24,
    backgroundColor: Colors.black,
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 28,
  },
  tryOnLabel: { color: Colors.white, fontWeight: '600', fontSize: 15 },
});
