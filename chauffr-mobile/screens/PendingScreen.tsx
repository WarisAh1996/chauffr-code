import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Clock } from 'lucide-react-native';
import { theme } from '../lib/theme';

type PendingScreenProps = {
  onBack: () => void;
};

export function PendingScreen({ onBack }: PendingScreenProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>Chauffr</Text>
      <View style={styles.content}>
        <Clock
          size={96}
          color={theme.colors.teal[400]}
          strokeWidth={1.5}
          style={styles.icon}
        />
        <Text style={styles.message}>
          Request Received. We are currently whitelisting organizations. You
          will receive an email once your domain is approved.
        </Text>
        <Pressable
          onPress={onBack}
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
          ]}
        >
          <Text style={styles.buttonText}>Back to Start</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.gradient.to,
    paddingHorizontal: 16,
    paddingTop: '15%',
  },
  logo: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.background,
    textAlign: 'center',
    marginBottom: 24,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginBottom: 32,
  },
  message: {
    fontSize: 16,
    lineHeight: 24,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    maxWidth: 360,
    marginBottom: 40,
  },
  button: {
    width: '100%',
    maxWidth: 360,
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: theme.colors.teal[500],
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPressed: {
    opacity: 0.9,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.foreground,
  },
});
