import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Image, PanResponder, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Geist_400Regular } from '@expo-google-fonts/geist/400Regular';
import { Geist_700Bold } from '@expo-google-fonts/geist/700Bold';
import * as Haptics from 'expo-haptics';
import * as SecureStore from 'expo-secure-store';
import { ArrowRight } from 'lucide-react-native';
import Connect from './Connect';
import Preloader from './Preloader';

const ONBOARDED_KEY = 'redbox_onboarded';
let cachedSeen: boolean | null = null;
let booted = false;

async function readOnboarded(): Promise<boolean> {
  try {
    if (Platform.OS === 'web') {
      return typeof window !== 'undefined' && window.localStorage.getItem(ONBOARDED_KEY) === '1';
    }
    return (await SecureStore.getItemAsync(ONBOARDED_KEY)) === '1';
  } catch {
    return false;
  }
}

async function writeOnboarded(): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') window.localStorage.setItem(ONBOARDED_KEY, '1');
      return;
    }
    await SecureStore.setItemAsync(ONBOARDED_KEY, '1');
  } catch {
    // Best-effort persistence if storage is unavailable on a device.
  }
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const LOGO_CROP = { x: 88, y: 110, w: 158, h: 46 };

const slides = [
  {
    art: { x: 90, y: 210, w: 370, h: 308 },
    title: 'Your dev environment',
    prefix: 'in ',
    accent: 'the cloud.',
    body: 'A secure, isolated workspace\npowered by AWS.',
  },
  {
    art: { x: 576, y: 218, w: 364, h: 280 },
    title: 'Build. Debug. Improve.',
    prefix: 'With ',
    accent: 'AI Agents.',
    body: 'Turn ideas into working code,\nfix issues and enhance your project\nautonomously.',
  },
  {
    art: { x: 1102, y: 190, w: 322, h: 320 },
    title: 'A developer agent',
    prefix: 'that ',
    accent: 'calls you.',
    body: 'Get a real-time call when\nyour input is needed —\nanytime, anywhere.',
  },
];

// Clip only the original 3D illustrations and brand mark. All copy and controls are native.
const Artwork = memo(function Artwork({ x, y, w, h, displayW, displayH }: {
  x: number; y: number; w: number; h: number; displayW: number; displayH: number;
}) {
  const sx = displayW / w;
  const sy = displayH / h;
  return (
    <View style={{ width: displayW, height: displayH, overflow: 'hidden' }}>
      <Image fadeDuration={0} accessible={false} source={require('./assets/onboarding.png')} resizeMode="stretch"
        style={{ position: 'absolute', width: 1536 * sx, height: 1024 * sy,
          left: -x * sx, top: -y * sy }} />
    </View>
  );
});

function Introduction({ onDone }: { onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const { width, height } = useWindowDimensions();
  const horizontalPad = width < 360 ? 18 : 24;
  const contentW = Math.min(width, 480) - horizontalPad * 2;
  const logoW = clamp(Math.round(contentW * 0.36), 108, 136);
  const logoH = Math.round(logoW * (LOGO_CROP.h / LOGO_CROP.w));
  const maxHeroH = clamp(Math.round(Math.min(height * 0.36, contentW * 0.84)), 140, 295);
  const maxHeroW = Math.min(Math.round(contentW * 0.88), 315);
  const titleSize = clamp(Math.round(width * 0.074), 24, 30);
  const bodySize = clamp(Math.round(width * 0.042), 14, 17);
  const buttonH = clamp(Math.round(width * 0.145), 50, 56);
  const slide = slides[index];
  const haptic = useCallback(() => { if (Platform.OS !== 'web') void Haptics.selectionAsync().catch(() => {}); }, []);
  const hapticRef = useRef(haptic);
  hapticRef.current = haptic;
  const swipe = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, { dx, dy }) => Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy),
    onPanResponderRelease: (_, { dx }) => {
      if (Math.abs(dx) > 45) {
        hapticRef.current();
        setIndex((current) => Math.max(0, Math.min(slides.length - 1, current + Math.sign(-dx))));
      }
    },
  }), []);

  if (!slide) return null;

  const artScale = Math.min(maxHeroW / slide.art.w, maxHeroH / slide.art.h);
  const artW = Math.round(slide.art.w * artScale);
  const artH = Math.round(slide.art.h * artScale);

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="light" />
      <View {...swipe.panHandlers} style={[styles.container, { paddingHorizontal: horizontalPad }]}>
        <ScrollView
          bounces={false}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.header}>
            <Artwork {...LOGO_CROP} displayW={logoW} displayH={logoH} />
            <Pressable
              accessibilityRole="button"
              hitSlop={12}
              onPress={() => {
                haptic();
                onDone();
              }}
              style={styles.skipButton}
            >
              <Text style={[styles.secondary, { fontSize: clamp(Math.round(width * 0.043), 15, 17) }]}>Skip</Text>
            </Pressable>
          </View>

          <View style={styles.heroSection}>
            <View style={[styles.heroBox, { height: maxHeroH }]}>
              <Artwork {...slide.art} displayW={artW} displayH={artH} />
            </View>

            <View style={styles.copyBlock}>
              <Text accessibilityRole="header" style={[styles.title, {
                fontSize: titleSize, lineHeight: Math.round(titleSize * 1.24), letterSpacing: -0.6 }]}>
                {slide.title}{'\n'}{slide.prefix}<Text style={styles.red}>{slide.accent}</Text>
              </Text>
              <Text style={[styles.body, {
                fontSize: bodySize, lineHeight: Math.round(bodySize * 1.45) }]}>
                {slide.body}
              </Text>
            </View>
          </View>

          <View style={styles.footer}>
            <View style={styles.dots}>
              {slides.map((item, i) => (
                <Pressable key={item.title} accessibilityRole="button" accessibilityLabel={item.title}
                  accessibilityState={{ selected: index === i }} onPress={() => setIndex(i)}
                  style={styles.dotHit}>
                  <View style={{ width: 10, height: 10, borderRadius: 20,
                    backgroundColor: i === index ? '#fa2632' : '#45464a' }} />
                </Pressable>
              ))}
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                haptic();
                if (index >= slides.length - 1) onDone();
                else setIndex(index + 1);
              }}
              style={({ pressed }) => [styles.button, { height: buttonH, opacity: pressed ? 0.85 : 1 }]}>
              <Text style={styles.buttonText}>
                {index === slides.length - 1 ? 'Get Started' : 'Next'}
              </Text>
              <ArrowRight color="white" size={22} strokeWidth={2.4} />
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  const [ready, setReady] = useState(booted);
  const [seen, setSeen] = useState<boolean | null>(cachedSeen);
  const [loaded, error] = useFonts({ Regular: Geist_400Regular, Bold: Geist_700Bold });

  useEffect(() => {
    if (!ready) {
      const timer = setTimeout(() => setReady(true), 240);
      return () => clearTimeout(timer);
    }
  }, [ready]);

  useEffect(() => {
    if (cachedSeen !== null) {
      setSeen(cachedSeen);
      return;
    }
    let active = true;
    void readOnboarded().then((value) => {
      cachedSeen = value;
      if (active) setSeen(value);
    });
    return () => {
      active = false;
    };
  }, []);

  const fontsReady = loaded || Boolean(error);
  useEffect(() => {
    if (ready && fontsReady && seen !== null) {
      booted = true;
    }
  }, [ready, fontsReady, seen]);

  const completeOnboarding = () => {
    cachedSeen = true;
    setSeen(true);
    void writeOnboarded();
  };

  if (!ready || seen === null || !fontsReady) return <Preloader />;
  return (
    <SafeAreaProvider>
      {seen ? <Connect /> : <Introduction onDone={completeOnboarding} />}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0d0e0f' },
  container: { flex: 1, width: '100%', maxWidth: 480, alignSelf: 'center' },
  scrollContent: { flexGrow: 1, justifyContent: 'space-between', paddingTop: 8, paddingBottom: 18, gap: 16 },
  header: { width: '100%', minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  skipButton: { minWidth: 48, minHeight: 44, alignItems: 'flex-end', justifyContent: 'center' },
  secondary: { color: '#bdbfc5', fontFamily: 'Regular' },
  heroSection: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', gap: 18 },
  heroBox: { width: '100%', alignItems: 'center', justifyContent: 'center' },
  copyBlock: { alignItems: 'center', gap: 10, paddingHorizontal: 4 },
  title: { color: '#f8f8fa', fontFamily: 'Bold', textAlign: 'center' },
  red: { color: '#fa2431' },
  body: { textAlign: 'center', fontFamily: 'Regular', color: '#ccd0d6' },
  footer: { width: '100%', alignItems: 'center', gap: 12 },
  dots: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  dotHit: { width: 28, height: 44, alignItems: 'center', justifyContent: 'center' },
  button: { width: '100%', backgroundColor: '#ed1d2c', borderRadius: 15,
    alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10 },
  buttonText: { color: 'white', fontFamily: 'Bold', fontSize: 18 },
});

