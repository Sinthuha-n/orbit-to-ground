import Feather from '@expo/vector-icons/Feather';
import React from 'react';
import {
  GestureResponderEvent,
  Pressable,
  StyleProp,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { MinTouchTarget, Spacing } from '@/constants/theme';
import { useFavourites } from '@/features/favourites/hooks/use-favourites';
import { ToggleFavouritePayload } from '@/features/favourites/types/favourites';
import { useTheme } from '@/hooks/use-theme';

interface FavouriteButtonProps {
  item: ToggleFavouritePayload;
  size?: number;
  variant?: 'floating' | 'inline' | 'topBar';
  style?: StyleProp<ViewStyle>;
}

export function FavouriteButton({
  item,
  size = 20,
  variant = 'floating',
  style,
}: FavouriteButtonProps) {
  const theme = useTheme();
  const { isFavourite, toggleFavourite } = useFavourites();
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);

  const isFav = isFavourite(item.nasaId);

  const animatedIconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = (e: GestureResponderEvent) => {
    e.stopPropagation();
    toggleFavourite(item, (isNowFav) => {
      if (reduceMotion) return;
      if (isNowFav) {
        scale.value = withSequence(
          withSpring(1.26, { damping: 10, stiffness: 280 }),
          withSpring(1, { damping: 14, stiffness: 220 })
        );
      } else {
        scale.value = withSequence(
          withTiming(0.84, { duration: 90 }),
          withSpring(1, { damping: 14, stiffness: 220 })
        );
      }
    });
  };

  const getContainerStyle = (pressed: boolean) => {
    if (variant === 'floating') {
      return [
        styles.floatingContainer,
        {
          backgroundColor: isFav
            ? 'rgba(229, 72, 77, 0.18)'
            : 'rgba(0, 0, 0, 0.45)',
          borderColor: isFav ? '#E5484D' : 'rgba(255, 255, 255, 0.25)',
        },
        pressed && styles.pressed,
        style,
      ];
    }

    if (variant === 'topBar') {
      return [
        styles.topBarContainer,
        {
          backgroundColor: isFav
            ? 'rgba(229, 72, 77, 0.18)'
            : theme.backgroundElement,
          borderColor: isFav ? '#E5484D' : 'transparent',
        },
        pressed && styles.pressed,
        style,
      ];
    }

    return [
      styles.inlineContainer,
      {
        backgroundColor: isFav
          ? 'rgba(229, 72, 77, 0.15)'
          : theme.backgroundElement,
      },
      pressed && styles.pressed,
      style,
    ];
  };

  return (
    <Pressable
      onPress={handlePress}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      accessibilityRole="button"
      accessibilityLabel={
        isFav
          ? `Remove ${item.title} from favourites`
          : `Add ${item.title} to favourites`
      }
      accessibilityState={{ selected: isFav }}
      accessibilityHint={
        isFav
          ? 'Removes this orbital observation from your saved list'
          : 'Saves this orbital observation to your favourites'
      }
      style={({ pressed }) => getContainerStyle(pressed)}>
      <Animated.View style={animatedIconStyle}>
        <Feather
          name="heart"
          size={size}
          color={isFav ? theme.danger : variant === 'floating' ? '#FFFFFF' : theme.text}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  floatingContainer: {
    width: MinTouchTarget,
    height: MinTouchTarget,
    borderRadius: MinTouchTarget / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 3,
  },
  topBarContainer: {
    width: MinTouchTarget,
    height: MinTouchTarget,
    borderRadius: MinTouchTarget / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  inlineContainer: {
    width: MinTouchTarget,
    height: MinTouchTarget,
    borderRadius: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.92 }],
  },
});
