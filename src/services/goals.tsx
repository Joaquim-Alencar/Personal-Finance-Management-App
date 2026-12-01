
import { supabase } from '@/lib/supabase';
import * as Crypto from 'expo-crypto';

export type GoalPriority = 'Baixa' | 'Média' | 'Alta';

export type GoalArea =
  | 'Viagem'
  | 'Tecnologia'
  | 'Casa'
  | 'Educação'
  | 'Veículo'
  | 'Outro';

export type Goal = {
  id: string;
  name: string;
  area: GoalArea;
  priority: GoalPriority;
  targetAmount: number;
};

type GoalRow = {
  id: string;
  name: string;
  area: string;
  priority: string;
  target_amount: number;
};

const areaToDatabase: Record<GoalArea, string> = {
  Viagem: 'viagem',
  Tecnologia: 'tecnologia',
  Casa: 'casa',
  Educação: 'educacao',
  Veículo: 'veiculo',
  Outro: 'outro',
};

const areaFromDatabase: Record<string, GoalArea> = {
  viagem: 'Viagem',
  tecnologia: 'Tecnologia',
  casa: 'Casa',
  educacao: 'Educação',
  veiculo: 'Veículo',
  outro: 'Outro',
};

const priorityToDatabase: Record<GoalPriority, string> = {
  Baixa: 'baixa',
  Média: 'media',
  Alta: 'alta',
};

const priorityFromDatabase: Record<string, GoalPriority> = {
  baixa: 'Baixa',
  media: 'Média',
  alta: 'Alta',
};

async function getUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();

  if (error) throw error;
  if (!data.user) throw new Error('Utilizador não autenticado.');

  return data.user.id;
}

function mapGoal(row: GoalRow): Goal {
  return {
    id: row.id,
    name: row.name,
    area: areaFromDatabase[row.area] ?? 'Outro',
    priority: priorityFromDatabase[row.priority] ?? 'Média',
    targetAmount: Number(row.target_amount),
  };
}

export async function getGoals(): Promise<Goal[]> {
  const userId = await getUserId();

  const { data, error } = await supabase
    .from('goals')
    .select('id, name, area, priority, target_amount')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;

  return (data ?? []).map((row) => mapGoal(row as GoalRow));
}

export async function createGoal(
  goal: Omit<Goal, 'id'>
): Promise<Goal> {
  const userId = await getUserId();

  const row = {
    id: Crypto.randomUUID(),
    user_id: userId,
    name: goal.name.trim(),
    area: areaToDatabase[goal.area],
    priority: priorityToDatabase[goal.priority],
    target_amount: goal.targetAmount,
  };

  const { data, error } = await supabase
    .from('goals')
    .insert(row)
    .select('id, name, area, priority, target_amount')
    .single();

  if (error) throw error;

  return mapGoal(data as GoalRow);
}

export async function deleteGoal(id: string): Promise<void> {
  const userId = await getUserId();

  const { error } = await supabase
    .from('goals')
    .delete()
    .eq('id', id)
    .eq('user_id', userId);

  if (error) throw error;
}
