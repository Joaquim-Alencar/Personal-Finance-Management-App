import { supabase } from '@/lib/supabase';
import { useState } from 'react';
import { Button, Text, View } from 'react-native';

export default function TestSupabase() {
  const [result, setResult] = useState('Ainda não testado');

  async function testConnection() {
    setResult('A testar...');

    const { data, error } = await supabase
      .from('profiles')
      .select('id, name');

    if (error) {
      setResult(`Erro: ${error.message}`);
      return;
    }

    setResult(
      `Ligação estabelecida!\nPerfis visíveis: ${data.length}`
    );
  }

  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24 }}>
      <Text style={{ marginBottom: 20 }}>{result}</Text>
      <Button title="Testar Supabase" onPress={testConnection} />
    </View>
  );
}