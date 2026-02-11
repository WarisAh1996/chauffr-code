import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import MapView, { Region } from 'react-native-maps';
import * as Location from 'expo-location';
import { ArrowLeft, MapPin } from 'lucide-react-native';
import { supabase } from '../lib/supabase';
import { theme } from '../lib/theme';

const RIYADH_DEFAULT = { latitude: 24.7136, longitude: 46.6753 };

type MapSelectionScreenProps = {
  type?: 'pickup' | 'destination';
  bookingId: string | null;
  returnTo?: string;
  onBack: () => void;
  onConfirm: (returnTo: string) => void;
};

export function MapSelectionScreen({
  type = 'destination',
  bookingId,
  returnTo = 'summary',
  onBack,
  onConfirm,
}: MapSelectionScreenProps) {
  const [region, setRegion] = useState<Region | null>(null);
  const [address, setAddress] = useState('');
  const [saving, setSaving] = useState(false);
  const [geocodeLoading, setGeocodeLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const title = type === 'pickup' ? 'Pickup Location' : 'Destination Location';

  const reverseGeocode = useCallback(async (lat: number, lng: number) => {
    setGeocodeLoading(true);
    try {
      const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;
      if (!apiKey) {
        setAddress(`${lat.toFixed(6)}, ${lng.toFixed(6)}`);
        return;
      }
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`
      );
      const data = await res.json();
      if (data.status === 'OK' && data.results?.[0]) {
        setAddress(data.results[0].formatted_address ?? '');
      } else {
        setAddress(`${lat.toFixed(6)}, ${lng.toFixed(6)}`);
      }
    } catch {
      setAddress(`${lat.toFixed(6)}, ${lng.toFixed(6)}`);
    } finally {
      setGeocodeLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!bookingId) return;
    let mounted = true;
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          if (mounted) {
            setRegion({
              ...RIYADH_DEFAULT,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            });
            setAddress(`${RIYADH_DEFAULT.latitude}, ${RIYADH_DEFAULT.longitude}`);
          }
          return;
        }
        const loc = await Location.getCurrentPositionAsync({});
        if (mounted) {
          const coords = {
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          };
          setRegion(coords);
          reverseGeocode(coords.latitude, coords.longitude);
        }
      } catch {
        if (mounted) {
          setRegion({
            ...RIYADH_DEFAULT,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          });
          reverseGeocode(RIYADH_DEFAULT.latitude, RIYADH_DEFAULT.longitude);
        }
      }
    })();
    return () => {
      mounted = false;
    };
  }, [bookingId, reverseGeocode]);

  const handleRegionChangeComplete = useCallback(
    (r: Region) => {
      setRegion(r);
      reverseGeocode(r.latitude, r.longitude);
    },
    [reverseGeocode]
  );

  const handleConfirm = useCallback(async () => {
    if (!region || !bookingId) return;
    setSaving(true);
    setError(null);
    try {
      const updatePayload =
        type === 'pickup'
          ? {
              pickup_formatted_address: address || null,
              pickup_lat: region.latitude,
              pickup_lng: region.longitude,
            }
          : {
              destination_formatted_address: address || null,
              destination_lat: region.latitude,
              destination_lng: region.longitude,
            };
      const { error: err } = await supabase
        .from('ride_bookings')
        .update(updatePayload)
        .eq('id', bookingId);
      if (err) throw err;
      onConfirm(returnTo);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update');
    } finally {
      setSaving(false);
    }
  }, [region, address, bookingId, type, returnTo, onConfirm]);

  if (!bookingId) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Missing booking ID</Text>
      </View>
    );
  }

  if (!region) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Map first - fills container, then overlays render on top */}
      <MapView
        style={styles.map}
        initialRegion={region}
        onRegionChangeComplete={handleRegionChangeComplete}
        showsUserLocation
        showsMyLocationButton={false}
      />

      {/* Back button - after MapView for correct zIndex */}
      <View style={styles.backButton}>
        <Pressable
          onPress={onBack}
          style={({ pressed }) => [
            styles.backButtonInner,
            pressed && styles.backButtonPressed,
          ]}
        >
          <ArrowLeft size={20} color={theme.colors.foreground} strokeWidth={2} />
        </Pressable>
      </View>

      {/* Bottom sheet - after MapView for correct zIndex */}
      <View style={styles.bottomSheet}>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.addressRow}>
          <View style={styles.addressIcon}>
            <MapPin size={20} color={theme.colors.orange[500]} />
          </View>
          <Text style={styles.addressText} numberOfLines={1}>
            {geocodeLoading ? 'Locating...' : address || 'Dragging map...'}
          </Text>
        </View>
        {error && <Text style={styles.errorText}>{error}</Text>}
        <Pressable
          onPress={handleConfirm}
          disabled={saving}
          style={({ pressed }) => [
            styles.confirmButton,
            (saving || pressed) && styles.confirmButtonDisabled,
          ]}
        >
          <Text style={styles.confirmButtonText}>
            {saving ? 'Updating...' : 'Confirm Location'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: theme.colors.background,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  backButton: {
    position: 'absolute',
    left: 16,
    top: 48,
    zIndex: 20,
  },
  backButtonInner: {
    width: 40,
    height: 40,
    borderRadius: 14.4,
    borderWidth: 1,
    borderColor: theme.colors.slate[200],
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonPressed: {
    opacity: 0.9,
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: theme.colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    zIndex: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.foreground,
    marginBottom: 16,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 14.4,
    borderWidth: 1,
    borderColor: theme.colors.slate[200],
    backgroundColor: theme.colors.background,
    marginBottom: 16,
  },
  addressIcon: {
    width: 40,
    height: 40,
    borderRadius: 14.4,
    backgroundColor: theme.colors.orange[50],
    alignItems: 'center',
    justifyContent: 'center',
  },
  addressText: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.foreground,
  },
  errorText: {
    color: theme.colors.error,
    fontSize: 14,
    marginBottom: 8,
  },
  confirmButton: {
    backgroundColor: theme.colors.gradient.from,
    paddingVertical: 16,
    borderRadius: 14.4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmButtonDisabled: {
    opacity: 0.5,
  },
  confirmButtonText: {
    color: theme.colors.background,
    fontSize: 16,
    fontWeight: '600',
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.background,
  },
});
