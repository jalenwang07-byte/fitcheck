import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, Image, Pressable } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../../../components/ui/Button';
import { Colors } from '../../../constants/colors';

const PHOTO_SLOTS = [
  { key: 'front', label: 'Front View', required: true },
  { key: 'side', label: 'Side View', required: true },
  { key: 'back', label: 'Back View', required: false },
  { key: 'face', label: 'Face Close-up', required: false },
];

export default function OnboardingPhotosScreen() {
  const router = useRouter();
  const [photos, setPhotos] = useState<Record<string, string>>({});

  async function pickPhoto(key: string) {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.85,
      allowsEditing: true,
      aspect: [3, 5],
    });
    if (!result.canceled && result.assets[0]) {
      setPhotos((prev) => ({ ...prev, [key]: result.assets[0].uri }));
    }
  }

  const canContinue = photos['front'] && photos['side'];

  function handleContinue() {
    const uris = PHOTO_SLOTS.map((s) => photos[s.key]).filter(Boolean) as string[];
    router.push({ pathname: '/(auth)/onboarding/body-info' as any, params: { photoUris: JSON.stringify(uris) } });
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Build your avatar</Text>
        <Text style={styles.subtitle}>Upload photos so we can create your digital twin.</Text>

        <FlatList
          data={PHOTO_SLOTS}
          numColumns={2}
          columnWrapperStyle={styles.row}
          keyExtractor={(item) => item.key}
          renderItem={({ item }) => (
            <Pressable style={styles.slot} onPress={() => pickPhoto(item.key)}>
              {photos[item.key] ? (
                <Image source={{ uri: photos[item.key] }} style={styles.photo} />
              ) : (
                <View style={styles.placeholder}>
                  <Ionicons name="add" size={32} color={Colors.gray400} />
                </View>
              )}
              <Text style={styles.slotLabel}>
                {item.label}{item.required ? ' *' : ''}
              </Text>
            </Pressable>
          )}
        />

        <Button label="Continue" onPress={handleContinue} disabled={!canContinue} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  container: { flex: 1, padding: 24, gap: 20 },
  title: { fontSize: 28, fontWeight: '800', color: Colors.black },
  subtitle: { fontSize: 15, color: Colors.gray400 },
  row: { justifyContent: 'space-between' },
  slot: { width: '47%', marginBottom: 14 },
  placeholder: {
    width: '100%',
    aspectRatio: 0.75,
    backgroundColor: Colors.offWhite,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Colors.gray200,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photo: { width: '100%', aspectRatio: 0.75, borderRadius: 16 },
  slotLabel: { fontSize: 12, fontWeight: '600', color: Colors.gray600, marginTop: 6, textAlign: 'center' },
});
