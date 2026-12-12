import Feather from '@expo/vector-icons/Feather';
import * as SplashScreen from 'expo-splash-screen';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Keyframe, useReducedMotion } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Colors } from '@/constants/theme';
export { OrbitArtwork as AnimatedIcon } from './space-ui';

const fade = new Keyframe({ 0: { opacity: 1 }, 100: { opacity: 0 } });

export function AnimatedSplashOverlay() {
  const [animate, setAnimate] = useState(false);
  const [visible, setVisible] = useState(true);
  const reduced = useReducedMotion();
  if (!visible) return null;

  const logo = <Feather name="globe" size={48} color={Colors.dark.accent} />;
  return animate ? (
    <Animated.View
      pointerEvents="none"
      entering={fade.duration(300).withCallback((finished) => {
        'worklet';
        if (finished) scheduleOnRN(setVisible, false);
      })}
      style={styles.overlay}>
      {logo}
    </Animated.View>
  ) : (
    <View
      pointerEvents="none"
      onLayout={() => {
        SplashScreen.hideAsync().finally(() => {
          if (reduced) setVisible(false);
          else setAnimate(true);
        });
      }}
      style={styles.overlay}>
      {logo}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Colors.dark.background,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
});
