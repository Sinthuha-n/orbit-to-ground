import Feather from '@expo/vector-icons/Feather';
import React, { useEffect, useState } from 'react';
import { Pressable, type PressableProps, StyleSheet, TextInput, type TextInputProps, View, type ViewProps } from 'react-native';
import Animated, { cancelAnimation, Easing, FadeIn, FadeInDown, FadeOut, interpolateColor, LinearTransition, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSpring, withTiming } from 'react-native-reanimated';

import { Colors, MinTouchTarget } from '@/constants/theme';
import { ThemedText } from './themed-text';

const colors = Colors.dark;
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const AnimatedInput = Animated.createAnimatedComponent(TextInput);

/** Small, bounded entrance delays keep long virtualized lists responsive. */
export function Entrance({ children, delay = 0, ...props }: ViewProps & { delay?: number }) {
  const reduced = useReducedMotion();
  return <Animated.View {...props} entering={reduced ? undefined : FadeInDown.duration(360).delay(Math.min(delay, 240))} exiting={reduced ? undefined : FadeOut.duration(160)} layout={reduced ? undefined : LinearTransition.duration(180)}>{children}</Animated.View>;
}

export function SpringPressable({ style, onPressIn, onPressOut, children, accessibilityState, disabled, ...props }: PressableProps) {
  const reduced = useReducedMotion();
  const scale = useSharedValue(1);
  const [pressed, setPressed] = useState(false);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return <AnimatedPressable {...props} disabled={disabled} accessibilityRole={props.accessibilityRole ?? 'button'} accessibilityState={{ ...accessibilityState, disabled: !!disabled }}
    onPressIn={(event) => { setPressed(true); if (!reduced) scale.set(withSpring(0.97, { damping: 18, stiffness: 320 })); onPressIn?.(event); }}
    onPressOut={(event) => { setPressed(false); scale.set(reduced ? 1 : withSpring(1, { damping: 18, stiffness: 320 })); onPressOut?.(event); }}
    style={[typeof style === 'function' ? style({ pressed, hovered: false }) : style, { minHeight: MinTouchTarget, minWidth: MinTouchTarget }, animatedStyle, disabled && { opacity: 0.5 }]}>
    {typeof children === 'function' ? children({ pressed, hovered: false }) : children}
  </AnimatedPressable>;
}

/** Focus is signalled by a cyan underline as well as color. Keeps native input semantics. */
export function FocusInput({ style, onFocus, onBlur, ...props }: TextInputProps) {
  const reduced = useReducedMotion();
  const focus = useSharedValue(0);
  const animatedStyle = useAnimatedStyle(() => ({ borderBottomColor: interpolateColor(focus.value, [0, 1], ['transparent', colors.accent]) }));
  return <AnimatedInput {...props} selectionColor={colors.accent} underlineColorAndroid="transparent"
    onFocus={(event) => { focus.set(reduced ? 1 : withTiming(1, { duration: 180 })); onFocus?.(event); }}
    onBlur={(event) => { focus.set(reduced ? 0 : withTiming(0, { duration: 180 })); onBlur?.(event); }}
    style={[{ minHeight: 48, minWidth: 0 }, style, { borderBottomWidth: 2 }, animatedStyle]} />;
}

export function TopicChip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const reduced = useReducedMotion();
  const progress = useSharedValue(selected ? 1 : 0);
  useEffect(() => { progress.set(reduced ? Number(selected) : withTiming(Number(selected), { duration: 180 })); }, [selected, reduced, progress]);
  const style = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(progress.value, [0, 1], [colors.backgroundElement, colors.backgroundSelected]), borderColor: interpolateColor(progress.value, [0, 1], [colors.borderSubtle, colors.accent]) }));
  return <Animated.View style={[{ borderRadius: 24, borderWidth: 1 }, style]}><SpringPressable onPress={onPress} accessibilityLabel={`Filter by ${label}`} accessibilityState={{ selected }} style={{ paddingHorizontal: 16, justifyContent: 'center', flexDirection: 'row', alignItems: 'center', gap: 6 }}>
    {selected && <Feather name="check" size={12} color={colors.accent} />}
    <ThemedText type="small" style={{ textTransform: 'capitalize', color: selected ? colors.accent : colors.textSecondary }}>{label}</ThemedText>
  </SpringPressable></Animated.View>;
}

export function OrbitArtwork({ compact = false }: { compact?: boolean }) {
  const reduced = useReducedMotion();
  const angle = useSharedValue(0);
  const stars = useSharedValue(0.55);
  useEffect(() => {
    if (!reduced) {
      // Finite ambient movement: no perpetual work on inactive screens.
      angle.value = withTiming(160, { duration: 18000, easing: Easing.linear });
      stars.value = withRepeat(withTiming(1, { duration: 2200 }), 4, true);
    }
    return () => { cancelAnimation(angle); cancelAnimation(stars); };
  }, [angle, stars, reduced]);
  const orbitStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${angle.value}deg` }] }));
  const starStyle = useAnimatedStyle(() => ({ opacity: stars.value }));
  return <View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.art, compact && styles.compactArt]}>
    <Animated.View style={[StyleSheet.absoluteFill, starStyle]}>{Array.from({ length: 12 }, (_, i) => <View key={i} style={[styles.star, { left: `${(i * 29 + 3) % 96}%`, top: `${(i * 37 + 8) % 91}%`, opacity: i % 3 ? 0.5 : 1 }]} />)}</Animated.View>
    <View style={styles.atmosphere} />
    <View style={styles.planet}><View style={styles.continent} /><View style={styles.continentSmall} /><View style={styles.planetShade} /></View>
    <View style={styles.ringTilt}><Animated.View style={[styles.ring, orbitStyle]}><View style={styles.satellite} /></Animated.View></View>
    <View style={styles.outerRing} />
  </View>;
}

export function MissionHero() {
  return <Entrance style={styles.hero}>
    <ThemedText type="code" style={styles.eyebrow}>A NEW PERSPECTIVE</ThemedText>
    <OrbitArtwork compact />
    <ThemedText style={styles.heroTitle}>One planet.{'\n'}Endless discoveries.</ThemedText>
    <ThemedText style={styles.heroCopy}>Follow Earth’s stories from orbit.{'\n'}Make them your own on the ground.</ThemedText>
    <View style={styles.heroFooter}><Feather name="crosshair" size={14} color={colors.accent} /><ThemedText type="code" style={styles.caption}>NASA EARTH OBSERVATIONS</ThemedText></View>
  </Entrance>;
}

export function ObservationSkeleton() {
  const reduced = useReducedMotion();
  const opacity = useSharedValue(0.5);
  useEffect(() => {
    if (!reduced) opacity.value = withRepeat(withTiming(1, { duration: 900 }), 8, true);
    return () => cancelAnimation(opacity);
  }, [opacity, reduced]);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return <Animated.View accessible accessibilityLabel="Loading observation" style={[styles.skeleton, style]}>
    <View style={styles.skeletonImage} /><View style={styles.skeletonLine} /><View style={[styles.skeletonLine, { width: '55%' }]} />
  </Animated.View>;
}

export function FadeContent({ children, ...props }: ViewProps) {
  const reduced = useReducedMotion();
  return <Animated.View {...props} entering={reduced ? undefined : FadeIn.duration(220)}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  art: { height: 180, width: 260, maxWidth: '100%', overflow: 'hidden', alignSelf: 'center', alignItems: 'center', justifyContent: 'center' },
  compactArt: { position: 'absolute', right: -64, top: 10, opacity: 0.6 },
  atmosphere: { width: 160, height: 160, borderRadius: 80, backgroundColor: 'rgba(65, 132, 255, 0.07)', position: 'absolute' },
  planet: { width: 104, height: 104, borderRadius: 52, backgroundColor: '#184B78', overflow: 'hidden', borderWidth: 1, borderColor: '#477BA7' },
  continent: { position: 'absolute', width: 58, height: 38, backgroundColor: '#409A9F', borderRadius: 22, top: 10, left: 8, transform: [{ rotate: '-30deg' }] },
  continentSmall: { position: 'absolute', width: 30, height: 44, backgroundColor: '#397F91', borderRadius: 16, bottom: 3, right: 22, transform: [{ rotate: '30deg' }] },
  planetShade: { position: 'absolute', width: 100, height: 120, backgroundColor: 'rgba(5, 12, 29, 0.55)', borderRadius: 60, left: 42, top: -5 },
  ringTilt: { position: 'absolute', transform: [{ rotate: '-24deg' }, { scaleY: 0.55 }] },
  ring: { width: 212, height: 212, borderRadius: 106, borderWidth: 1, borderColor: '#628FC9' },
  satellite: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#8FE8F4', position: 'absolute', top: 27, right: 25 },
  outerRing: { width: 244, height: 148, borderRadius: 122, borderWidth: 1, borderColor: 'rgba(146, 134, 235, 0.16)', position: 'absolute', transform: [{ rotate: '-24deg' }] },
  star: { position: 'absolute', width: 2, height: 2, borderRadius: 1, backgroundColor: '#C9E6FF' },
  hero: { overflow: 'hidden', backgroundColor: '#101E36', borderRadius: 24, borderWidth: 1, borderColor: '#263A59', padding: 24, gap: 16, marginVertical: 12 },
  eyebrow: { color: '#AFA9F4', fontSize: 10, letterSpacing: 2 },
  heroTitle: { fontSize: 30, lineHeight: 35, fontWeight: '700', letterSpacing: -0.8, maxWidth: 300 },
  heroCopy: { color: '#B0C0D7', fontSize: 13, lineHeight: 20, maxWidth: 260 },
  heroFooter: { flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 8 },
  caption: { color: colors.accent, fontSize: 10, letterSpacing: 1 },
  skeleton: { padding: 16, borderRadius: 24, backgroundColor: colors.backgroundElement, gap: 16, marginBottom: 20 },
  skeletonImage: { height: 180, borderRadius: 16, backgroundColor: colors.backgroundSelected },
  skeletonLine: { height: 14, width: '80%', borderRadius: 7, backgroundColor: colors.backgroundSelected },
});
