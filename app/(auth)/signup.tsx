import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { signUp } from '../../services/supabase/auth';
import { Colors } from '../../constants/colors';

export default function SignupScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSignup() {
    setError('');
    if (!username.trim()) { setError('Username is required'); return; }
    if (!email.trim() || !email.includes('@')) { setError('Enter a valid email'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await signUp(email.trim(), password, username.trim().toLowerCase());
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Sign up failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
        <Text style={styles.title}>Create account</Text>

        <View style={styles.form}>
          <Input label="Username" value={username} onChangeText={setUsername} autoCapitalize="none" placeholder="yourhandle" />
          <Input label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="you@example.com" />
          <Input label="Password" value={password} onChangeText={setPassword} secureTextEntry placeholder="min 6 characters" />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Button label="Create Account" onPress={handleSignup} loading={loading} />
          <Pressable onPress={() => router.back()}>
            <Text style={styles.link}>Already have an account? Sign in</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  container: { flex: 1, paddingHorizontal: 28, justifyContent: 'center' },
  title: { fontSize: 32, fontWeight: '800', color: Colors.black, marginBottom: 40, letterSpacing: -0.5 },
  form: { gap: 16 },
  error: { color: Colors.error, fontSize: 13, textAlign: 'center' },
  link: { color: Colors.gray400, textAlign: 'center', fontSize: 14 },
});
