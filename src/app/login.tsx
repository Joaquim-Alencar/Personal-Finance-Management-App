
import { Colors } from '@/constants/theme';
import { supabase } from '@/lib/supabase';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
 const colors = {
    background: Colors.dark.background,
    surface: Colors.dark.backgroundElement,
    border: Colors.dark.backgroundSelected,
    primary: '#6758FF',
    primaryLight: '#8175FF',
    text: Colors.dark.text,
    textSecondary: Colors.dark.textSecondary,
    textMuted: '#626675',
    white: '#FFFFFF',
    };
    
export default function LoginScreen() {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

   

  async function handleAuth() {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Atenção', 'Preenche o email e a palavra-passe.');
      return;
    }

    if (isRegister && !name.trim()) {
      Alert.alert('Atenção', 'Introduz o teu nome.');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Atenção', 'A palavra-passe deve ter pelo menos 6 caracteres.');
      return;
    }

    setLoading(true);

    try {
      if (isRegister) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              name: name.trim(),
            },
          },
        });

        if (error) throw error;

        if (data.session) {
          Alert.alert('Bem-vindo ao Fingest!', 'A tua conta foi criada com sucesso.');
          router.replace('/(tabs)');
        } else {
          Alert.alert(
            'Conta criada!',
            'Verifica o teu email para confirmares a conta antes de iniciares sessão.',
          );
          setIsRegister(false);
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) throw error;

        router.replace('/(tabs)');
      }
    } catch (error: any) {
      Alert.alert(
        isRegister ? 'Erro no registo' : 'Erro no login',
        error.message || 'Ocorreu um erro inesperado.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logoContainer}>
          <View style={styles.logo}>
            <Ionicons name="wallet" size={36} color={colors.white} />
          </View>

          <Text style={styles.appName}>Fingest</Text>
          <Text style={styles.subtitle}>As tuas finanças, sob controlo.</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.title}>
            {isRegister ? 'Criar conta' : 'Bem-vindo de volta'}
          </Text>

          <Text style={styles.description}>
            {isRegister
              ? 'Cria uma conta para começares a gerir as tuas finanças.'
              : 'Inicia sessão para acederes às tuas finanças.'}
          </Text>

          {isRegister && (
            <>
              <Text style={styles.label}>Nome</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="person-outline" size={20} color={colors.textSecondary} />
                <TextInput
                  style={styles.input}
                  placeholder="O teu nome"
                  placeholderTextColor={colors.textMuted}
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                />
              </View>
            </>
          )}

          <Text style={styles.label}>Email</Text>
          <View style={styles.inputContainer}>
            <Ionicons name="mail-outline" size={20} color={colors.textSecondary} />
            <TextInput
              style={styles.input}
              placeholder="exemplo@email.com"
              placeholderTextColor={colors.textMuted}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <Text style={styles.label}>Palavra-passe</Text>
          <View style={styles.inputContainer}>
            <Ionicons name="lock-closed-outline" size={20} color={colors.textSecondary} />
            <TextInput
              style={styles.input}
              placeholder="Mínimo de 6 caracteres"
              placeholderTextColor={colors.textMuted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />
            <Pressable onPress={() => setShowPassword(!showPassword)}>
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={21}
                color={colors.textSecondary}
              />
            </Pressable>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.button,
              pressed && { opacity: 0.8 },
              loading && { opacity: 0.6 },
            ]}
            onPress={handleAuth}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.buttonText}>
                {isRegister ? 'Criar conta' : 'Iniciar sessão'}
              </Text>
            )}
          </Pressable>

          <Pressable
            style={styles.switchButton}
            onPress={() => setIsRegister(!isRegister)}
            disabled={loading}
          >
            <Text style={styles.switchText}>
              {isRegister
                ? 'Já tens conta? '
                : 'Ainda não tens conta? '}
              <Text style={styles.switchHighlight}>
                {isRegister ? 'Iniciar sessão' : 'Registar'}
              </Text>
            </Text>
          </Pressable>
        </View>

        <Text style={styles.footer}>Fingest · Gestão financeira pessoal</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 26,
    paddingVertical: 40,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 42,
  },
  logo: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  appName: {
    color: colors.text,
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 14,
    marginTop: 6,
  },
  form: {
    width: '100%',
  },
  title: {
    color: colors.text,
    fontSize: 25,
    fontWeight: '700',
    marginBottom: 9,
  },
  description: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 28,
  },
  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 9,
    marginTop: 17,
  },
  inputContainer: {
    height: 54,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 13,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  input: {
    flex: 1,
    color: colors.text,
    fontSize: 15,
    height: '100%',
  },
  button: {
    height: 55,
    backgroundColor: colors.primary,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 30,
  },
  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  switchButton: {
    alignItems: 'center',
    marginTop: 25,
  },
  switchText: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  switchHighlight: {
    color: colors.primaryLight,
    fontWeight: '700',
  },
  footer: {
    color: colors.textMuted,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 45,
  },
});
