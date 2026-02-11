import React, { useCallback, useRef, useState } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  StyleSheet,
  NativeSyntheticEvent,
  NativeScrollEvent,
  Dimensions,
} from 'react-native';
import { PromoBanner } from './PromoBanner';
import { theme } from '../lib/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type BannerCarouselProps = {
  banners: { imageUrl?: string | null; key: string }[];
};

export function BannerCarousel({ banners }: BannerCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef<ScrollView>(null);

  const onScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offsetX = e.nativeEvent.contentOffset.x;
      const index = Math.round(offsetX / SCREEN_WIDTH);
      setActiveIndex(Math.min(index, banners.length - 1));
    },
    [banners.length]
  );

  const scrollToIndex = (index: number) => {
    scrollRef.current?.scrollTo({
      x: index * SCREEN_WIDTH,
      animated: true,
    });
    setActiveIndex(index);
  };

  if (banners.length === 0) return null;

  return (
    <View style={styles.section}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScroll}
        snapToInterval={SCREEN_WIDTH}
        snapToAlignment="start"
        decelerationRate="fast"
        contentContainerStyle={styles.scrollContent}
      >
        {banners.map((banner) => (
          <View key={banner.key} style={styles.bannerItem}>
            <PromoBanner imageUrl={banner.imageUrl} />
          </View>
        ))}
      </ScrollView>
      <View style={styles.dots}>
        {banners.map((_, index) => (
          <Pressable
            key={index}
            onPress={() => scrollToIndex(index)}
            style={[
              styles.dot,
              index === activeIndex ? styles.dotActive : styles.dotInactive,
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: 48,
    width: '100%',
  },
  scrollContent: {
    gap: 16,
  },
  bannerItem: {
    width: SCREEN_WIDTH - 32,
    marginHorizontal: 16,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotActive: {
    backgroundColor: theme.colors.slate[600],
  },
  dotInactive: {
    backgroundColor: 'rgba(0,28,46,0.3)',
  },
});
