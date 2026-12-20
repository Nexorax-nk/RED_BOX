import '../styles/fields.css';
import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import { Geist_400Regular } from '@expo-google-fonts/geist/400Regular';
import { Geist_700Bold } from '@expo-google-fonts/geist/700Bold';

export default function Layout() {
  useFonts({ Regular: Geist_400Regular, Bold: Geist_700Bold });
  return <Stack screenOptions={{headerShown:false,contentStyle:{backgroundColor:'#0d0d0f'}}}/>;
}
