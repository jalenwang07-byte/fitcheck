import React from 'react';
import { View, Image, Text, StyleSheet, Pressable } from 'react-native';
import { GarmentRow } from '../services/supabase/types';
import { Colors } from '../constants/colors';

interface GarmentCardProps {
  garment: GarmentRow;
  selected?: boolean;
  onPress?: () => void;
}

export function GarmentCard({ garment, selected, onPress }: GarmentCardProps) {
  const imageUri = garment.processed_image_url ?? garment.front_image_url;

  return (
    <Pressable style={[styles.card, selected && styles.selected]} onPress={onPress}>
      <Image source={{ uri: imageUri }} style={styles.image} resizeMode="contain" />
      {selected && <View style={styles.selectedOverlay} />}
      <Text style={styles.name} numberOfLines={1}>{garment.name}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '47%',
    backgroundColor: Colors.offWhite,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selected: { borderColor: Colors.black },
  image: { width: '100%', aspectRatio: 0.85, backgroundColor: Colors.gray100 },
  selectedOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.08)',
  },
  name: { fontSize: 12, fontWeight: '600', padding: 8, color: Colors.black },
});
