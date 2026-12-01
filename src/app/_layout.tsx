
import { supabase } from '@/lib/supabase';
import { NavigationBar } from 'expo-navigation-bar';
import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect, useState } from 'react';

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();

  const [sessionChecked, setSessionChecked] = useState(false);
  const [hasSession, setHasSession] = useState(false);

  // Verificar e acompanhar a sessão do utilizador
  useEffect(() => {
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        console.error('Erro ao verificar sessão:', error.message);
      }

      setHasSession(!!data.session);
      setSessionChecked(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (
        event === 'SIGNED_IN' ||
        event === 'SIGNED_OUT' ||
        event === 'INITIAL_SESSION'
      ) {
        setHasSession(!!session);
        setSessionChecked(true);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Redirecionar conforme o estado da autenticação
  useEffect(() => {
    if (!sessionChecked) return;

    const inTabs = segments[0] === '(tabs)';

    if (hasSession && !inTabs) {
      router.replace('/(tabs)');
    } else if (!hasSession && inTabs) {
      router.replace('/login');
    }
  }, [sessionChecked, hasSession, segments, router]);

  if (!sessionChecked) {
    return null;
  }

  return (
    <>
      <NavigationBar style="dark" />

      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="login" />
        <Stack.Screen name="(tabs)" />
      </Stack>
    </>
  );
}
