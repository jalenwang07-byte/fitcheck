import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { Colors } from '../../../constants/colors';

const BODY_TYPES = ['Slim', 'Athletic', 'Average', 'Curvy'];

export default function BodyInfoScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ photoUris: string }>();
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [bodyType, setBodyType] = useState<string | null>(null);
  const [heightUnit, setHeightUnit] = useState<'cm' | 'ft'>('cm');
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lb'>('kg');

  function toMetric(): { heightCm: number; weightKg: number } {
    const h = parseFloat(height);
    const w = parseFloat(weight);
    const heightCm = heightUnit === 'cm' ? h : Math.round(h * 30.48);
    const weightKg = weightUnit === 'kg' ? w : Math.round(w * 0.453592);
    return { heightCm, weightKg };
  }

  const canContinue = parseFloat(height) > 0 && parseFloat(weight) > 0;

  function handleContinue() {
    const { heightCm, weightKg } = toMetric();
    router.push({
      pathname: '/(auth)/onboarding/processing' as any,
      params: {
        photoUris: params.photoUris,
        heightCm: String(heightCm),
        weightKg: String(weightKg),
        bodyType: bodyType ?? '',
      },
    });
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Your measurements</Text>
        <Text style={styles.subtitle}>Used to build your avatar proportions.</Text>

        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Input label={`Height (${heightUnit})`} value={height} onChangeText={setHeight} keyboardType="decimal-pad" placeholder={heightUnit === 'cm' ? '175' : "5'9\""} />
          </View>
          <Pressable style={styles.unitToggle} onPress={() => setHeightUnit(heightUnit === 'cm' ? 'ft' : 'cm')}>
            <Text style={styles.unitText}>{heightUnit === 'cm' ? 'ft' : 'cm'}</Text>
          </Pressable>
        </View>

        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Input label={`Weight (${weightUnit})`} value={weight} onChangeText={setWeight} keyboardType="decimal-pad" placeholder={weightUnit === 'kg' ? '70' : '154'} />
          </View>
          <Pressable style={styles.unitToggle} onPress={() => setWeightUnit(weightUnit === 'kg' ? 'lb' : 'kg')}>
            <Text style={styles.unitText}>{weightUnit === 'kg' ? 'lb' : 'kg'}</Text>
          </Pressable>
        </View>

        <Text style={styles.sectionLabel}>Body type (optional)</Text>
        <View style={styles.bodyTypes}>
          {BODY_TYPES.map((type) => (
            <Pressable
              key={type}
              style={[styles.chip, bodyType === type && styles.chipSelected]}
              onPress={() => setBodyType(bodyType === type ? null : type)}
            >
              <Text style={[styles.chipText, bodyType === type && styles.chipTextSelected]}>{type}</Text>
            </Pressable>
          ))}
        </View>

        <Button label="Build My Avatar" onPress={handleContinue} disabled={!canContinue} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  container: { flex: 1, padding: 24, gap: 20 },
  title: { fontSize: 28, fontWeight: '800', color: Colors.black },
  subtitle: { fontSize: 15, color: Colors.gray400 },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  unitToggle: { height: 52, paddingHorizontal: 16, borderRadius: 14, borderWidth: 1.5, borderColor: Colors.gray200, justifyContent: 'center' },
  unitText: { fontWeight: '700', color: Colors.black },
  sectionLabel: { fontSize: 12, fontWeight: '600', color: Colors.gray600, textTransform: 'uppercase', letterSpacing: 0.5 },
  bodyTypes: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 20, borderWidth: 1.5, borderColor: Colors.gray200 },
  chipSelected: { backgroundColor: Colors.black, borderColor: Colors.black },
  chipText: { fontSize: 14, fontWeight: '600', color: Colors.black },
  chipTextSelected: { color: Colors.white },
});
