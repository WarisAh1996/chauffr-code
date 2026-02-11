import React, { useState } from 'react';
import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { Car, PlaneTakeoff, PlaneLanding, Clock } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import type { ServiceIconName } from './ServiceIconSlot';
import { theme } from '../lib/theme';

const ICON_MAP: Record<ServiceIconName, LucideIcon> = {
  car: Car,
  planeTakeoff: PlaneTakeoff,
  planeLanding: PlaneLanding,
  clock: Clock,
};

type ScheduleServiceIconProps = {
  label: string;
  iconName: ServiceIconName;
  imageUrl?: string | null;
  isActive: boolean;
  onClick: () => void;
};

export function ScheduleServiceIcon({
  label,
  iconName,
  imageUrl,
  isActive,
  onClick,
}: ScheduleServiceIconProps) {
  const [imageError, setImageError] = useState(false);
  const showImage = imageUrl && !imageError;
  const Icon = ICON_MAP[iconName] ?? Clock;

  return (
    <Pressable
      onPress={onClick}
      style={({ pressed }) => [
        styles.container,
        isActive && styles.containerActive,
        pressed && styles.containerPressed,
      ]}
    >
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
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 98,
    flexShrink: 0,
    alignItems: 'center',
    paddingVertical: 12,
  },
  containerActive: {
    borderRadius: 14.4,
    borderWidth: 1,
    borderColor: theme.colors.slate[300],
    backgroundColor: '#E3F0F5',
  },
  containerPressed: {
    opacity: 0.9,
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
    marginTop: 8,
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.foreground,
    textAlign: 'center',
  },
});
