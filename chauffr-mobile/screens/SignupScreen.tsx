import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Loader2 } from 'lucide-react-native';
import { supabase } from '../lib/supabase';
import { theme } from '../lib/theme';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type SignupScreenProps = {
  onVerify: (email: string) => void;
  onPending: () => void;
};

export function SignupScreen({ onVerify, onPending }: SignupScreenProps) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const isValidEmail = EMAIL_REGEX.test(email.trim());
  const canContinue = isValidEmail && !loading;

  const handleContinue = async () => {
    if (!canContinue) return;
    const domain = (email.split('@')[1] ?? '').toLowerCase().trim();

    setLoading(true);
    try {
      // Check if domain is provisioned in the admin portal
      const { data, error } = await supabase
        .from('provisioned_domains')
        .select('domain');

      if (error) {
        Alert.alert('Error', `Supabase error: ${error.message}`);
        setLoading(false);
        return;
      }

      const normalizedRows = (Array.isArray(data) ? data : []).map((row) =>
        (row.domain ?? '').toLowerCase().trim()
      );
      const isProvisioned = normalizedRows.includes(domain);

      if (!isProvisioned) {
        // Domain not provisioned - redirect to pending
        setLoading(false);
        onPending();
        return;
      }

      // Domain is provisioned - proceed with OTP
      const { error: otpError } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: { shouldCreateUser: true },
      });
      if (otpError) {
        Alert.alert('Error', `OTP error: ${otpError.message}`);
        setLoading(false);
        return;
      }
      onVerify(email.trim());
    } catch (err) {
      Alert.alert(
        'Error',
        err instanceof Error ? err.message : String(err)
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.inner}>
        <Text style={styles.logo}>Chauffr</Text>
        <Text style={styles.title}>Welcome</Text>
        <Text style={styles.subtitle}>
          Enter your work or personal email to begin.
        </Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="name@company.com"
          placeholderTextColor={theme.colors.slate[400]}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          editable={!loading}
        />
        <View style={styles.spacer} />
        <Pressable
          onPress={handleContinue}
          disabled={!canContinue}
          style={({ pressed }) => [
            styles.button,
            (!canContinue || pressed) && styles.buttonDisabled,
          ]}
        >
          {loading ? (
            <ActivityIndicator size="small" color={theme.colors.background} />
          ) : (
            <Text style={styles.buttonText}>Continue</Text>
          )}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    paddingHorizontal: 16,
  },
  inner: {
    flex: 1,
    paddingTop: '15%',
    paddingBottom: 32,
  },
  logo: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.foreground,
    textAlign: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.foreground,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: theme.colors.foreground,
    opacity: 0.8,
    marginBottom: 40,
  },
  input: {
    height: 56,
    borderRadius: 14.4,
    borderWidth: 1,
    borderColor: theme.colors.slate[200],
    backgroundColor: theme.colors.background,
    paddingHorizontal: 16,
    fontSize: 16,
    color: theme.colors.foreground,
  },
  spacer: {
    flex: 1,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 14.4,
    backgroundColor: theme.colors.gradient.from,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.background,
  },
});
