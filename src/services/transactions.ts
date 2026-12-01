import { supabase } from '@/lib/supabase';
import * as Crypto from 'expo-crypto';

export type RecurrenceUnit = 'days' | 'weeks' | 'months';

export type RecurrenceInput = {
  interval: number;
  unit: RecurrenceUnit;
};

export type NewTransaction = {
  type: 'despesa' | 'receita';
  value: number;
  category: string;
  description: string;
  date: string;
  goalId?: string;
  recurrence?: RecurrenceInput;
};

export type Transaction = {
  id: string;
  type: 'despesa' | 'receita';
  value: number;
  category: string;
  description: string;
  date: string;
  createdAt: string;
  goalId?: string;
  recurrenceId?: string;
};

type DatabaseTransaction = {
  id: string;
  user_id: string;
  goal_id: string | null;
  type: 'despesa' | 'receita';
  value: number;
  category: string;
  description: string;
  date: string;
  created_at: string;
  recurrence_id: string | null;
};

// Converter uma data para YYYY-MM-DD, respeitando o dia local.
function toDateOnly(value: string): string {
  const date = parseDate(value);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

// Interpretar datas sem provocar alterações de dia por causa do UTC.
function parseDate(value: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);

  if (match) {
    return new Date(
      Number(match[1]),
      Number(match[2]) - 1,
      Number(match[3])
    );
  }

  return new Date(value);
}

// Calcular a próxima ocorrência.
function addRecurrenceInterval(
  date: Date,
  interval: number,
  unit: RecurrenceUnit,
  anchorDay: number
): Date {
  if (unit === 'days') {
    const result = new Date(date);
    result.setDate(result.getDate() + interval);
    return result;
  }

  if (unit === 'weeks') {
    const result = new Date(date);
    result.setDate(result.getDate() + interval * 7);
    return result;
  }

  const targetMonth = date.getMonth() + interval;
  const targetYear = date.getFullYear() +
    Math.floor(targetMonth / 12);
  const normalizedMonth = targetMonth % 12;

  const lastDay = new Date(
    targetYear,
    normalizedMonth + 1,
    0
  ).getDate();

  return new Date(
    targetYear,
    normalizedMonth,
    Math.min(anchorDay, lastDay)
  );
}

// Converter os dados da base de dados para o formato da aplicação.
function mapTransaction(row: DatabaseTransaction): Transaction {
  return {
    id: row.id,
    type: row.type,
    value: Number(row.value),
    category: row.category,
    description: row.description,
    date: row.date,
    createdAt: row.created_at,
    goalId: row.goal_id ?? undefined,
    recurrenceId: row.recurrence_id ?? undefined,
  };
}

// Obter o utilizador autenticado.
async function getAuthenticatedUser() {
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error) throw error;

  if (!user) {
    throw new Error('Utilizador não autenticado.');
  }

  return user;
}

// INSERT: adicionar uma transação e, se necessário, a recorrência.
export async function insertTransaction(
  transaction: NewTransaction
): Promise<Transaction> {
  const user = await getAuthenticatedUser();

  const transactionId = Crypto.randomUUID();
  const transactionDate = toDateOnly(transaction.date);

  // Primeiro, guardar a transação inicial.
  const { data, error } = await supabase
    .from('transactions')
    .insert({
      id: transactionId,
      user_id: user.id,
      goal_id: transaction.goalId ?? null,
      type: transaction.type,
      value: transaction.value,
      category: transaction.category,
      description: transaction.description,
      date: transactionDate,
    })
    .select()
    .single();

  if (error) throw error;

  // Se for recorrente, guardar a configuração separadamente.
  if (transaction.recurrence) {
    try {
      const { interval, unit } = transaction.recurrence;

      if (!Number.isInteger(interval) || interval <= 0) {
        throw new Error('Intervalo de recorrência inválido.');
      }

      const originalDate = parseDate(transactionDate);
      const anchorDay = originalDate.getDate();

      const nextDate = addRecurrenceInterval(
        originalDate,
        interval,
        unit,
        anchorDay
      );

      // A coluna frequency antiga continua obrigatória
      // no esquema atual da base de dados.
      const frequency = {
        days: 'daily',
        weeks: 'weekly',
        months: 'monthly',
      }[unit];

      const { error: recurrenceError } = await supabase
        .from('recurring_transactions')
        .insert({
          id: transactionId,
          user_id: user.id,
          goal_id: transaction.goalId ?? null,
          type: transaction.type,
          value: transaction.value,
          category: transaction.category,
          description: transaction.description,
          frequency,
          interval_value: interval,
          unit,
          anchor_day: anchorDay,
          next_date: toDateOnly(nextDate.toISOString()),
          active: true,
        });

      if (recurrenceError) throw recurrenceError;
    } catch (recurrenceError) {
      // Se não conseguirmos guardar a recorrência,
      // remover a transação inicial para evitar dados incompletos.
      await supabase
        .from('transactions')
        .delete()
        .eq('id', transactionId)
        .eq('user_id', user.id);

      throw recurrenceError;
    }
  }

  return mapTransaction(data as DatabaseTransaction);
}

// SELECT: obter as transações do utilizador.
export async function getTransactions(): Promise<Transaction[]> {
  const user = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', user.id)
    .order('date', { ascending: false });

  if (error) throw error;

  return (data as DatabaseTransaction[]).map(mapTransaction);
}

// DELETE: eliminar uma transação.
export async function deleteTransaction(id: string): Promise<void> {
  const user = await getAuthenticatedUser();

  const { error } = await supabase
    .from('transactions')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id);

  if (error) throw error;
}

// UPDATE: atualizar uma transação.
export async function updateTransaction(
  id: string,
  updates: Partial<Omit<NewTransaction, 'recurrence'>>
): Promise<Transaction> {
  const user = await getAuthenticatedUser();

  const databaseUpdates = {
    ...(updates.type !== undefined && { type: updates.type }),
    ...(updates.value !== undefined && { value: updates.value }),
    ...(updates.category !== undefined && { category: updates.category }),
    ...(updates.description !== undefined && {
      description: updates.description,
    }),
    ...(updates.date !== undefined && {
      date: toDateOnly(updates.date),
    }),
    ...(updates.goalId !== undefined && {
      goal_id: updates.goalId,
    }),
  };

  const { data, error } = await supabase
    .from('transactions')
    .update(databaseUpdates)
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) throw error;

  return mapTransaction(data as DatabaseTransaction);
}

// Cancelar futuras ocorrências sem apagar o histórico.
export async function cancelRecurringTransaction(
  id: string
): Promise<void> {
  const user = await getAuthenticatedUser();

  const { error } = await supabase
    .from('recurring_transactions')
    .update({ active: false })
    .eq('id', id)
    .eq('user_id', user.id);

  if (error) throw error;
}
