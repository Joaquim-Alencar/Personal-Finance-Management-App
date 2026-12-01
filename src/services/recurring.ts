
import { supabase } from '@/lib/supabase';

export type RecurringTransaction = {
  id: string;
  type: 'despesa' | 'receita';
  value: number;
  category: string;
  description: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  intervalValue: number;
  unit: 'days' | 'weeks' | 'months';
  anchorDay: number;
  nextDate: string;
  goalId?: string;
  active: boolean;
};

type RecurringRow = {
  id: string;
  type: 'despesa' | 'receita';
  value: number;
  category: string;
  description: string;
  frequency: RecurringTransaction['frequency'];
  interval_value: number;
  unit: RecurringTransaction['unit'];
  anchor_day: number;
  next_date: string;
  goal_id: string | null;
  active: boolean;
};

export async function getRecurringTransactions(): Promise<RecurringTransaction[]> {
  const { data: userData, error: userError } =
    await supabase.auth.getUser();

  if (userError) throw userError;
  if (!userData.user) throw new Error('Utilizador não autenticado.');

  const { data, error } = await supabase
    .from('recurring_transactions')
    .select(
      'id, type, value, category, description, frequency, interval_value, unit, anchor_day, next_date, goal_id, active'
    )
    .eq('user_id', userData.user.id)
    .eq('active', true)
    .order('next_date', { ascending: true });

  if (error) throw error;

  return (data ?? []).map((row: RecurringRow) => ({
    id: row.id,
    type: row.type,
    value: Number(row.value),
    category: row.category,
    description: row.description,
    frequency: row.frequency,
    intervalValue: row.interval_value,
    unit: row.unit,
    anchorDay: row.anchor_day,
    nextDate: row.next_date,
    goalId: row.goal_id ?? undefined,
    active: row.active,
  }));
}

export async function cancelRecurringTransaction(id: string): Promise<void> {
  const { data: userData, error: userError } =
    await supabase.auth.getUser();

  if (userError) throw userError;
  if (!userData.user) throw new Error('Utilizador não autenticado.');

  const { error } = await supabase
    .from('recurring_transactions')
    .update({ active: false })
    .eq('id', id)
    .eq('user_id', userData.user.id);

  if (error) throw error;
}

// Calcula as ocorrências futuras previstas para o mês atual.
export async function getRecurringAmountThisMonth(): Promise<number> {
  const recurring = await getRecurringTransactions();

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  function addInterval(date: Date, item: RecurringTransaction): Date {
    const result = new Date(date);

    if (item.unit === 'days') {
      result.setDate(result.getDate() + item.intervalValue);
    } else if (item.unit === 'weeks') {
      result.setDate(result.getDate() + item.intervalValue * 7);
    } else {
      const targetMonth = result.getMonth() + item.intervalValue;
      const targetYear = result.getFullYear() + Math.floor(targetMonth / 12);
      const normalizedMonth = targetMonth % 12;
      const lastDay = new Date(
        targetYear,
        normalizedMonth + 1,
        0
      ).getDate();

      result.setFullYear(targetYear, normalizedMonth, Math.min(item.anchorDay, lastDay));
    }

    return result;
  }

  let total = 0;

  for (const item of recurring) {
    let date = new Date(`${item.nextDate}T00:00:00`);
    let count = 0;

    // Inclui ocorrências ainda previstas para este mês.
    // As ocorrências vencidas já são lançadas pelo Cron como transações.
    while (date < monthStart && count < 1000) {
      date = addInterval(date, item);
      count++;
    }

    while (date >= monthStart && date < monthEnd && count < 2000) {
      if (date > now) total += item.value;

      date = addInterval(date, item);
      count++;
    }
  }

  return total;
}
