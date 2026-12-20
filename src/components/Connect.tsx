import Invite from './Invite';
import Home from './Home';
import { memo, useEffect, useState } from 'react';
import { ActivityIndicator, Platform, View, Text, Image, Linking, Pressable, ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { ArrowRight, Play } from 'lucide-react-native';

import { request, useGithub } from '../lib/github';
import { defaults } from './Profile';
import { useDemo } from '../lib/demo';
import { router } from 'expo-router';

type Flow = { id: string; code: string; interval: number };
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const BRAND_CROP = { x: 240, y: 130, w: 460, h: 310 };
const HERO_CROP = { x: 200, y: 525, w: 520, h: 345 };

const info = {
  'Terms of Service': 'Use this preview only with repositories you are authorized to access. Publishing can create branches, commits and draft pull requests. Review edits before publishing.',
  'Privacy Policy': 'GitHub handles authentication. The Redbox server keeps a GitHub token in memory for up to one hour to access authorized repositories. Selected source is sent to Bedrock. Workspace changes and history are stored in S3. Sign out to clear the server session.',
};

const EdgeFade = memo(function EdgeFade({ bg = '#0a090a', id }: { bg?: string; id: string }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={id + 'v'} x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0" stopColor={bg} stopOpacity="1" />
            <Stop offset="0.14" stopColor={bg} stopOpacity="0" />
            <Stop offset="0.86" stopColor={bg} stopOpacity="0" />
            <Stop offset="1" stopColor={bg} stopOpacity="1" />
          </LinearGradient>
          <LinearGradient id={id + 'h'} x1="0%" y1="0%" x2="100%" y2="0%">
            <Stop offset="0" stopColor={bg} stopOpacity="1" />
            <Stop offset="0.12" stopColor={bg} stopOpacity="0" />
            <Stop offset="0.88" stopColor={bg} stopOpacity="0" />
            <Stop offset="1" stopColor={bg} stopOpacity="1" />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id}v)`} />
        <Rect width="100%" height="100%" fill={`url(#${id}h)`} />
      </Svg>
    </View>
  );
});

const ConnectArtwork = memo(function ConnectArtwork({ x, y, w, h, displayW, displayH, fadeId }: {
  x: number; y: number; w: number; h: number; displayW: number; displayH: number; fadeId: string;
}) {
  const sx = displayW / w;
  const sy = displayH / h;
  return (
    <View style={{ width: displayW, height: displayH, overflow: 'hidden' }}>
      <Image
        fadeDuration={0}
        accessible={false}
        source={require('../../assets/connect.png')}
        resizeMode="stretch"
        style={{
          position: 'absolute',
          width: 941 * sx,
          height: 1672 * sy,
          left: -x * sx,
          top: -y * sy,
        }}
      />
      <EdgeFade id={fadeId} />
    </View>
  );
});

const GithubMark = memo(function GithubMark({ size = 22 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        fill="white"
        d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.385-1.335-1.754-1.335-1.754-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.303-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12Z"
      />
    </Svg>
  );
});

export default function Connect() {
  const { width, height } = useWindowDimensions();
  const horizontalPad = width < 360 ? 18 : 24;
  const contentW = Math.min(width, 480) - horizontalPad * 2;
  const brandW = clamp(Math.round(Math.min(contentW * 0.62, height * 0.24)), 150, 235);
  const brandH = Math.round(brandW * (BRAND_CROP.h / BRAND_CROP.w));
  const heroW = clamp(Math.round(Math.min(contentW * 0.78, height * 0.30)), 180, 285);
  const heroH = Math.round(heroW * (HERO_CROP.h / HERO_CROP.w));
  const [flow, setFlow] = useState<Flow>();
  const { account, connect, logout } = useGithub();
  const [detail, setDetail] = useState<keyof typeof info>();
  const [error, setError] = useState('');
  const [demo, setDemo] = useState(false);
  const [busy, setBusy] = useState(false);

  const judge=process.env.EXPO_PUBLIC_JUDGE==='1';
  const [invite,showInvite]=useState(false);
  async function start(code?:string) {
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setError('');
    setBusy(true);
    try {
      setFlow(await request('start','',undefined,code?{invite:code}:undefined));
      showInvite(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sign-in failed');
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (!flow) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const data = await request('poll', flow.id, controller.signal);
        if (data.session) {
          if (controller.signal.aborted) return;
          setFlow(undefined);
          useDemo.setState(state => ({ projects: [], chats: {}, profile: { ...state.profile, connected: true, name: data.name }, tab: 'Home' }));
          const [, restored] = await Promise.allSettled([
            connect(data),
            request('workspace', data.session, controller.signal, { action: 'restore' }),
          ]);
          if (controller.signal.aborted || useGithub.getState().account !== data) return;
          if (restored.status === 'fulfilled' && Array.isArray(restored.value?.projects)) {
            useDemo.setState({ projects: restored.value.projects });
          }
          router.push('/new-workspace');
        } else {
          setFlow({ ...flow, interval: data.interval });
        }
      } catch (e) {
        if (!controller.signal.aborted) {
          setFlow(undefined);
          setError(e instanceof Error ? e.message : 'Sign-in failed');
        }
      }
    }, flow.interval * 1000);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [flow, connect]);

  function action(label: string, onPress: () => void) {
    return (
      <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.action, { opacity: pressed ? 0.85 : 1 }]}>
        <Text style={styles.actionText}>{label}</Text>
      </Pressable>
    );
  }

  if (demo || account) return <Home exit={() => { logout(); setDemo(false); }} />;

  if(invite)return <Invite onSubmit={start} error={error} busy={busy} back={()=>{showInvite(false);setError('');}}/>;
  if (flow) return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.panel}>
        <Text style={styles.label}>Enter this code on GitHub</Text>
        <Text selectable style={styles.title}>{flow.code}</Text>
        <Text style={[styles.label, styles.centerText]}>After approval, return here to see your repositories.</Text>
        {action('Open GitHub', () => Linking.openURL('https://github.com/login/device'))}
        {action('Cancel', () => setFlow(undefined))}
      </ScrollView>
    </SafeAreaView>
  );

  if (detail || error || busy) return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.panel}>
        {busy && <ActivityIndicator size="large" color="#d91323" />}
        <Text style={styles.title}>{detail || 'GitHub'}</Text>
        <Text style={[styles.label, styles.centerText]}>{detail ? info[detail] : error || 'Connecting…'}</Text>
        {error.includes('client ID') && action('Register GitHub App', () => Linking.openURL('https://github.com/settings/apps/new?name=Redbox&url=http%3A%2F%2F127.0.0.1%3A8190&webhook_active=false&contents=read'))}
        {!busy && action('Back', () => { setDetail(undefined); setError(''); })}
      </ScrollView>
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView
        bounces={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingHorizontal: horizontalPad }]}
      >
        <View style={styles.brandBlock}>
          <ConnectArtwork {...BRAND_CROP} displayW={brandW} displayH={brandH} fadeId="brand" />
          <Text style={[styles.tagline, { fontSize: clamp(Math.round(width * 0.044), 15, 18) }]}>
            Your engineer. Everywhere.
          </Text>
        </View>

        <View style={styles.heroBlock}>
          <ConnectArtwork {...HERO_CROP} displayW={heroW} displayH={heroH} fadeId="hero" />
          <View style={styles.headingGroup}>
            <Text style={[styles.heading, { fontSize: clamp(Math.round(width * 0.068), 23, 28) }]}>
              Connect your GitHub
            </Text>
            <Text style={[styles.subtitle, { fontSize: clamp(Math.round(width * 0.039), 14, 16) }]}>
              Import repos, run AI agents, and ship code{'\n'}— right from your phone.
            </Text>
          </View>
        </View>

        <View style={styles.ctaGroup}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Continue with GitHub"
            onPress={()=>judge?showInvite(true):start()}
            style={({ pressed }) => [styles.primaryButton, { opacity: pressed ? 0.85 : 1 }]}
          >
            <View style={styles.buttonLeft}>
              <GithubMark size={22} />
              <View style={styles.buttonDivider} />
              <Text style={styles.primaryButtonText}>Continue with GitHub</Text>
            </View>
            <ArrowRight color="white" size={20} strokeWidth={2.2} />
          </Pressable>

          {!judge&&<Pressable
            accessibilityRole="button"
            accessibilityLabel="Try Demo Workspace"
            onPress={() => {
              if (Platform.OS !== 'web') void Haptics.selectionAsync().catch(() => {});
              useDemo.setState({
                profile: defaults,
                projects: [
                  { name: 'redbox-web', branch: 'main', running: true },
                  { name: 'api-service', branch: 'dev', running: false },
                  { name: 'docs', branch: 'main', running: false },
                ],
              });
              setDemo(true);
            }}
            style={({ pressed }) => [styles.secondaryButton, { opacity: pressed ? 0.85 : 1 }]}
          >
            <View style={styles.buttonLeft}>
              <Play color="#fafafa" size={18} strokeWidth={2} />
              <Text style={styles.secondaryButtonText}>Try Demo Workspace</Text>
            </View>
            <ArrowRight color="#d4d4d8" size={20} strokeWidth={2} />
          </Pressable>}

          <View style={styles.legalRow}>
            <Text style={styles.legalText}>By continuing, you agree to our</Text>
            <View style={styles.legalLinks}>
              <Pressable accessibilityRole="button" accessibilityLabel="Terms of Service" hitSlop={8} onPress={() => setDetail('Terms of Service')}>
                <Text style={styles.legalLink}>Terms of Service</Text>
              </Pressable>
              <Text style={styles.legalText}> and </Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Privacy Policy" hitSlop={8} onPress={() => setDetail('Privacy Policy')}>
                <Text style={styles.legalLink}>Privacy Policy</Text>
              </Pressable>
              <Text style={styles.legalText}>.</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0a090a' },
  scrollContent: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    paddingBottom: 18,
    gap: 16,
  },
  brandBlock: { alignItems: 'center', gap: 2 },
  tagline: { color: '#f4f4f6', fontFamily: 'Bold', textAlign: 'center', marginTop: -4 },
  heroBlock: { alignItems: 'center', gap: 12 },
  headingGroup: { alignItems: 'center', gap: 8, paddingHorizontal: 8 },
  heading: { color: '#ffffff', fontFamily: 'Bold', textAlign: 'center', letterSpacing: -0.5 },
  subtitle: { color: '#b8b8be', fontFamily: 'Regular', textAlign: 'center', lineHeight: 22 },
  ctaGroup: { width: '100%', gap: 12, alignItems: 'center' },
  primaryButton: {
    width: '100%',
    minHeight: 54,
    borderRadius: 15,
    backgroundColor: '#d91323',
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  secondaryButton: {
    width: '100%',
    minHeight: 52,
    borderRadius: 15,
    backgroundColor: '#151517',
    borderWidth: 1,
    borderColor: '#343438',
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  buttonLeft: { flexDirection: 'row', alignItems: 'center', gap: 14, flex: 1 },
  buttonDivider: { width: 1, height: 22, backgroundColor: '#ffffff40' },
  primaryButtonText: { color: '#ffffff', fontFamily: 'Bold', fontSize: 16 },
  secondaryButtonText: { color: '#f4f4f6', fontFamily: 'Regular', fontSize: 16 },
  legalRow: { alignItems: 'center', paddingTop: 4 },
  legalLinks: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' },
  legalText: { color: '#9ca3af', fontFamily: 'Regular', fontSize: 12.5, lineHeight: 19, textAlign: 'center' },
  legalLink: { color: '#fa2632', fontFamily: 'Regular', fontSize: 12.5, lineHeight: 19 },
  panel: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 20, maxWidth: 480, width: '100%', alignSelf: 'center' },
  action: { backgroundColor: '#d91323', borderRadius: 15, paddingHorizontal: 28, paddingVertical: 14, minHeight: 48, justifyContent: 'center' },
  actionText: { color: 'white', fontFamily: 'Bold', fontSize: 16 },
  label: { color: '#eee', fontFamily: 'Regular', fontSize: 16, lineHeight: 24 },
  centerText: { textAlign: 'center' },
  title: { color: 'white', fontFamily: 'Bold', fontSize: 27, textAlign: 'center' },
});

