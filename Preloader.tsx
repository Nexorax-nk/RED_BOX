import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Image, Platform, StyleSheet, View, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';

const artwork = require('./assets/redbox.png');

export default function Preloader() {
  const { width, height } = useWindowDimensions();
  const logoWidth = Math.min(width * 0.82, height * 0.52, 360);
  const logoHeight = logoWidth * 1672 / 941;
  const progress = useRef(new Animated.Value(0)).current;
  const [reduceMotion, setReduceMotion] = useState(true);

  useEffect(() => {
    let active = true;
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (active) setReduceMotion(enabled);
    }).catch(() => {});
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      progress.setValue(0);
      return;
    }
    const useNative = Platform.OS !== 'web';
    const glide = (toValue: number) => Animated.timing(progress, {
      toValue,
      duration: 1400,
      easing: Easing.inOut(Easing.sin),
      useNativeDriver: useNative,
    });
    const loop = Animated.loop(Animated.sequence([glide(1), glide(0)]));
    loop.start();
    return () => loop.stop();
  }, [progress, reduceMotion]);

  const topTranslate = progress.interpolate({ inputRange: [0, 1], outputRange: [0, 16] });
  const bottomTranslate = progress.interpolate({ inputRange: [0, 1], outputRange: [0, -16] });

  return (
    <View style={styles.screen} accessible accessibilityLabel="Redbox">
      <StatusBar hidden />
      <Animated.View
        pointerEvents="none"
        style={[styles.band, styles.topGlow, { height: height * 0.28, transform: [{ translateY: topTranslate }] }]}
      />
      <View style={{ width: logoWidth, height: logoHeight * 0.36, overflow: 'hidden' }}>
        <Image fadeDuration={0} source={artwork} style={{ width: logoWidth, height: logoHeight, top: -logoHeight * 0.28 }} />
      </View>
      <Animated.View
        pointerEvents="none"
        style={[styles.band, styles.bottomGlow, { height: height * 0.32, transform: [{ translateY: bottomTranslate }] }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' },
  band: { position: 'absolute', width: '100%' },
  topGlow: {
    top: -16,
    backgroundImage: 'radial-gradient(ellipse 75% 85% at 15% 0%, rgba(220, 18, 32, 0.38) 0%, rgba(0, 0, 0, 0) 75%)',
  },
  bottomGlow: {
    bottom: -16,
    backgroundImage: 'radial-gradient(ellipse 75% 85% at 85% 100%, rgba(220, 18, 32, 0.36) 0%, rgba(0, 0, 0, 0) 75%)',
  },
});



