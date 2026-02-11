import React, { useCallback, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Loader2 } from 'lucide-react-native';
import { supabase } from '../lib/supabase';
import { theme } from '../lib/theme';

const OTP_LENGTH = 6;

type VerifyScreenProps = {
  email: string;
  onVerified: () => void;
};

export function VerifyScreen({ email, onVerified }: VerifyScreenProps) {
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const inputRefs = useRef<(TextInput | null)[]>([]);

  const verifyOtp = useCallback(
    async (otpCode: string) => {
      if (!email || otpCode.length !== OTP_LENGTH) return;
      setError(null);
      setVerifying(true);
      try {
        const { error: verifyError } = await supabase.auth.verifyOtp({
          email,
          token: otpCode,
          type: 'email',
        });
        if (verifyError) {
          setError('Invalid or expired code. Please try again.');
          setVerifying(false);
          return;
        }
        onVerified();
      } catch {
        setError('Invalid or expired code. Please try again.');
      } finally {
        setVerifying(false);
      }
    },
    [email, onVerified]
  );

  const handleChange = useCallback(
    (index: number, value: string) => {
      setError(null);
      if (value.length > 1) {
        const pasted = value.replace(/\D/g, '').slice(0, OTP_LENGTH).split('');
        setDigits((prev) => {
          const next = [...prev];
          pasted.forEach((d, i) => {
            if (index + i < OTP_LENGTH) next[index + i] = d;
          });
          return next;
        });
        const focusIndex = Math.min(index + pasted.length, OTP_LENGTH - 1);
        setTimeout(() => inputRefs.current[focusIndex]?.focus(), 0);
        if (pasted.length === OTP_LENGTH) {
          setTimeout(() => verifyOtp(pasted.join('')), 0);
        }
        return;
      }

      const char = value.replace(/\D/g, '');
      if (char === '') {
        setDigits((prev) => {
          const next = [...prev];
          next[index] = '';
          return next;
        });
        if (index > 0) inputRefs.current[index - 1]?.focus();
        return;
      }

      setDigits((prev) => {
        const next = [...prev];
        next[index] = char;
        return next;
      });
      if (index < OTP_LENGTH - 1) {
        inputRefs.current[index + 1]?.focus();
      } else {
        const fullCode = digits.slice(0, index).join('') + char;
        if (fullCode.length === OTP_LENGTH) {
          setTimeout(() => verifyOtp(fullCode), 0);
        }
      }
    },
    [digits, verifyOtp]
  );

  const code = digits.join('');
  const canVerify = code.length === OTP_LENGTH && !verifying;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.inner}>
        <Text style={styles.logo}>Chauffr</Text>
        <Text style={styles.title}>Verify your email</Text>
        <Text style={styles.subtitle}>
          Enter the 6-digit code sent to your work email.
        </Text>
        <View style={styles.otpRow}>
          {digits.map((d, i) => (
            <TextInput
              key={i}
              ref={(el) => {
                inputRefs.current[i] = el;
              }}
              style={styles.otpInput}
              value={d}
              onChangeText={(v) => handleChange(i, v)}
              keyboardType="number-pad"
              maxLength={6}
              selectTextOnFocus
              editable={!verifying}
            />
          ))}
        </View>
        {error && <Text style={styles.errorText}>{error}</Text>}
        <View style={styles.spacer} />
        <Pressable
          onPress={() => verifyOtp(code)}
          disabled={!canVerify}
          style={({ pressed }) => [
            styles.button,
            (!canVerify || pressed) && styles.buttonDisabled,
          ]}
        >
          {verifying ? (
            <ActivityIndicator size="small" color={theme.colors.background} />
          ) : (
            <Text style={styles.buttonText}>Verify</Text>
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
  otpRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  otpInput: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 14.4,
    borderWidth: 1,
    borderColor: theme.colors.slate[200],
    backgroundColor: theme.colors.background,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '500',
    color: theme.colors.foreground,
  },
  errorText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.error,
    textAlign: 'center',
    marginBottom: 16,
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
