import React, { useState } from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { Car, PlaneTakeoff, PlaneLanding, Clock } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import { theme } from '../lib/theme';

export type ServiceIconName = 'car' | 'planeTakeoff' | 'planeLanding' | 'clock';

const ICON_MAP: Record<ServiceIconName, LucideIcon> = {
  car: Car,
  planeTakeoff: PlaneTakeoff,
  planeLanding: PlaneLanding,
  clock: Clock,
};

type ServiceIconSlotProps = {
  imageUrl?: string | null;
  iconName: ServiceIconName;
  label: string;
};

export function ServiceIconSlot({
  imageUrl,
  iconName,
  label,
}: ServiceIconSlotProps) {
  const [imageError, setImageError] = useState(false);
  const showImage = imageUrl && !imageError;
  const Icon = ICON_MAP[iconName] ?? Clock;

  return (
    <View style={styles.container}>
      <View style={styles.iconShell}>
        {showImage ? (
          <Image
            source={{ uri: imageUrl }}
            style={styles.image}
            resizeMode="contain"
            onError={() => setImageError(true)}
          />
        ) : (
          <Icon size={40} color={theme.colors.background} strokeWidth={2} />
        )}
      </View>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 12,
  },
  iconShell: {
    width: 68,
    height: 68,
    borderRadius: 14.4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: theme.colors.gradient.from,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: {
    width: 40,
    height: 40,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.foreground,
    textAlign: 'center',
  },
});
