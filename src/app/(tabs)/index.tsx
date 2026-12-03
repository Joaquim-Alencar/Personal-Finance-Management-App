
import TransactionItem from '@/components/TransactionItems';
import { getTransactions } from '@/services/transactions';
import { globalStyles } from '@/styles/global';
import {
  getRecurringTransactions,
  type RecurringTransaction,
} from '../../services/recurring';

import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import type { Transaction } from '@/services/transactions';


function getOccurrencesRemainingThisMonth(
  recurring: RecurringTransaction,
  now: Date
): number {
  const today = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );

  const monthStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    1
  );

  const monthEnd = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    0
  );

  let occurrenceDate = new Date(
    `${recurring.nextDate.slice(0, 10)}T00:00:00`
  );

  let occurrences = 0;
  let safetyLimit = 0;

  while (
    occurrenceDate <= monthEnd &&
    safetyLimit < 10000
  ) {
    if (
      occurrenceDate >= today &&
      occurrenceDate >= monthStart
    ) {
      occurrences++;
    }

    if (recurring.unit === 'days') {
      occurrenceDate.setDate(
        occurrenceDate.getDate() + recurring.intervalValue
      );
    } else if (recurring.unit === 'weeks') {
      occurrenceDate.setDate(
        occurrenceDate.getDate() +
          recurring.intervalValue * 7
      );
    } else if (recurring.unit === 'months') {
      const anchorDay =
        recurring.anchorDay ?? occurrenceDate.getDate();

      const targetMonth = new Date(
        occurrenceDate.getFullYear(),
        occurrenceDate.getMonth() + recurring.intervalValue,
        1
      );

      const lastDay = new Date(
        targetMonth.getFullYear(),
        targetMonth.getMonth() + 1,
        0
      ).getDate();

      occurrenceDate = new Date(
        targetMonth.getFullYear(),
        targetMonth.getMonth(),
        Math.min(anchorDay, lastDay)
      );
    } else {
      break;
    }

    safetyLimit++;
  }

  return occurrences;
}

export default function HomeScreen() {
  const [saldo, setSaldo] = useState(0);
  const [monthlyBalance, setMonthlyBalance] = useState(0);
  const [monthlyIncome, setMonthlyIncome] = useState(0);
  const [monthlyExpense, setMonthlyExpense] = useState(0);

  const [recurringAmount, setRecurringAmount] = useState(0);
  const [recurringCount, setRecurringCount] = useState(0);

  const [recentTransactions, setRecentTransactions] =
    useState<Transaction[]>([]);
async function loadFinanceData() {
  try {
    const [transactions, recurring] = await Promise.all([
      getTransactions(),
      getRecurringTransactions(),
    ]);

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const currentMonthTransactions = transactions.filter(
      (transaction) => {
        const date = new Date(
          `${transaction.date.slice(0, 10)}T00:00:00`
        );

        return (
          date.getMonth() === currentMonth &&
          date.getFullYear() === currentYear
        );
      }
    );

    const total = transactions.reduce(
      (sum, transaction) =>
        sum +
        (transaction.type === 'receita'
          ? transaction.value
          : -transaction.value),
      0
    );

    const income = currentMonthTransactions
      .filter((transaction) => transaction.type === 'receita')
      .reduce((sum, transaction) => sum + transaction.value, 0);

    const expense = currentMonthTransactions
      .filter((transaction) => transaction.type === 'despesa')
      .reduce((sum, transaction) => sum + transaction.value, 0);

    const monthly = income - expense;

    // Calcular o saldo líquido das recorrências deste mês
    const recurringBalance = recurring.reduce((sum, item) => {
  const occurrences = getOccurrencesRemainingThisMonth(item, now);

  const total = item.value * occurrences;

  return sum + (
    item.type === 'receita'
      ? total
      : -total
  );
}, 0);

    setSaldo(total);
    setMonthlyBalance(monthly);
    setMonthlyIncome(income);
    setMonthlyExpense(expense);

    setRecurringAmount(recurringBalance);
    setRecurringCount(recurring.length);

    const sortedTransactions = [...transactions].sort(
      (a, b) =>
        new Date(b.date).getTime() -
        new Date(a.date).getTime()
    );

    setRecentTransactions(sortedTransactions.slice(0, 3));
  } catch (error) {
    console.error('Erro ao carregar dados da Home:', error);
  }
}

  useFocusEffect(
    useCallback(() => {
      loadFinanceData();
    }, [])
  );

  // Percentagem de variação face ao saldo anterior ao mês atual.
  const previousBalance = saldo - monthlyBalance;

  const monthlyPercentage =
    previousBalance !== 0
      ? (monthlyBalance / Math.abs(previousBalance)) * 100
      : monthlyBalance > 0
        ? 100
        : 0;

  const percentageColor =
    monthlyPercentage > 0
      ? '#6EE7A8'
      : monthlyPercentage < 0
        ? '#FF6B6B'
        : '#FFD166';

  const percentageIcon: keyof typeof Ionicons.glyphMap =
    monthlyPercentage > 0
      ? 'trending-up'
      : monthlyPercentage < 0
        ? 'trending-down'
        : 'remove';

  return (
    <ScrollView
      style={globalStyles.container}
      contentContainerStyle={{
        paddingBottom: 100,
      }}
    >
      {/* TÍTULO */}

      <Text
        style={[
          globalStyles.title,
          { marginTop: 40 },
        ]}
      >
        Bem Vindo de Volta
      </Text>

      <Text
        style={[
          globalStyles.smallText,
          { marginTop: 0 },
        ]}
      >
        Aqui está o resumo das suas finanças
      </Text>

      {/* CARD DO SALDO */}

      <View style={styles.balanceCard}>
        <View style={styles.balanceHeader}>
          <View>
            <Text style={styles.balanceLabel}>
              Saldo atual
            </Text>

            <Text style={styles.balanceValue}>
              {saldo.toFixed(2)} €
            </Text>
          </View>

          <View style={styles.walletIcon}>
            <Ionicons
              name="wallet-outline"
              size={26}
              color="#FFFFFF"
            />
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.monthRow}>
          <View>
            <Text style={styles.monthLabel}>
              Este mês
            </Text>

            <Text style={styles.monthText}>
              Balanço mensal
            </Text>
          </View>

          <View style={styles.percentageContainer}>
            <Ionicons
              name={percentageIcon}
              size={18}
              color={percentageColor}
            />

            <Text
              style={[
                styles.percentage,
                { color: percentageColor },
              ]}
            >
              {monthlyPercentage > 0 ? '+' : ''}
              {monthlyPercentage.toFixed(2)}%
            </Text>
          </View>
        </View>
      </View>

      {/* RECEITAS / DESPESAS */}

      <Pressable onPress={() => router.push('/profile')}>
        <View style={styles.summaryRow}>
          {/* Receitas */}

          <View style={styles.summaryCard}>
            <View
              style={[
                styles.summaryIcon,
                styles.incomeIconBackground,
              ]}
            >
              <Ionicons
                name="arrow-down"
                size={20}
                color="#6EE7A8"
              />
            </View>

            <View style={styles.summaryInfo}>
              <Text style={styles.summaryLabel}>
                Receitas
              </Text>

              <Text
                style={[
                  styles.summaryValue,
                  styles.incomeValue,
                ]}
              >
                +{monthlyIncome.toFixed(2)} €
              </Text>

              <Text style={styles.summaryPeriod}>
                Este mês
              </Text>
            </View>
          </View>

          {/* Despesas */}

          <View style={styles.summaryCard}>
            <View
              style={[
                styles.summaryIcon,
                styles.expenseIconBackground,
              ]}
            >
              <Ionicons
                name="arrow-up"
                size={20}
                color="#FF6B6B"
              />
            </View>

            <View style={styles.summaryInfo}>
              <Text style={styles.summaryLabel}>
                Despesas
              </Text>

              <Text
                style={[
                  styles.summaryValue,
                  styles.expenseValue,
                ]}
              >
                -{monthlyExpense.toFixed(2)} €
              </Text>

              <Text style={styles.summaryPeriod}>
                Este mês
              </Text>
            </View>
          </View>
        </View>
      </Pressable>

      {/* COBRANÇAS RECORRENTES */}

      <View style={styles.recurringCard}>
        <View style={styles.recurringHeader}>
          <View>
            <Text style={styles.recurringTitle}>
              Cobranças recorrentes
            </Text>

            <Text style={styles.recurringSubtitle}>
              Previsto para este mês
            </Text>
          </View>

          <View style={styles.recurringIcon}>
            <Ionicons
              name="repeat-outline"
              size={23}
              color="#A78BFA"
            />
          </View>
        </View>

        <Text
          style={[
            styles.recurringAmount,
            {
              color:
                recurringAmount > 0
                  ? '#6EE7A8'
                  : recurringAmount < 0
                    ? '#FF6B6B'
                    : '#A78BFA',
            },
          ]}
        >
          {recurringAmount > 0 ? '+' : ''}
          {recurringAmount.toFixed(2)} €
        </Text>

        <View style={styles.recurringFooter}>
          <Text style={styles.recurringCount}>
            {recurringCount}{' '}
            {recurringCount === 1
              ? 'cobrança ativa'
              : 'cobranças ativas'}
          </Text>

          <TouchableOpacity
            style={styles.manageRecurringButton}
            activeOpacity={0.7}
            onPress={() => router.push('/recurring')}
          >
            <Text style={styles.manageRecurringText}>
              Gerir
            </Text>

            <Ionicons
              name="chevron-forward"
              size={15}
              color="#A78BFA"
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* TRANSAÇÕES RECENTES */}

      <View style={styles.transactionsSection}>
        <View style={styles.transactionsHeader}>
          <Text style={styles.transactionsTitle}>
            Transações recentes
          </Text>

          <TouchableOpacity
            style={styles.seeAllButton}
            activeOpacity={0.7}
            onPress={() =>
              router.push('/(tabs)/transaction')
            }
          >
            <Text style={styles.seeAllText}>
              Ver tudo
            </Text>

            <Ionicons
              name="chevron-forward"
              size={15}
              color="#8B7CFF"
            />
          </TouchableOpacity>
        </View>

        <View style={styles.transactionsList}>
          {recentTransactions.length > 0 ? (
            recentTransactions.map((transaction) => (
              <TransactionItem
                key={transaction.id}
                id={transaction.id}
                type={transaction.type}
                value={transaction.value}
                category={transaction.category}
                description={transaction.description}
                date={transaction.date}
                createdAt={transaction.createdAt}
                onDelete={loadFinanceData}
              />
            ))
          ) : (
            <View style={styles.emptyTransactions}>
              <View style={styles.emptyIcon}>
                <Ionicons
                  name="receipt-outline"
                  size={24}
                  color="#777783"
                />
              </View>

              <Text style={styles.emptyTitle}>
                Sem transações
              </Text>

              <Text style={styles.emptyText}>
                As tuas transações recentes vão aparecer aqui.
              </Text>
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

// ==================================================
// ESTILOS
// ==================================================

const styles = StyleSheet.create({
  balanceCard: {
    marginTop: 24,
    backgroundColor: '#6758FF',
    borderRadius: 24,
    padding: 22,
  },

  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  balanceLabel: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 14,
    fontWeight: '500',
  },

  balanceValue: {
    color: '#FFFFFF',
    fontSize: 36,
    fontWeight: '700',
    marginTop: 6,
  },

  walletIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.18)',
    marginVertical: 20,
  },

  monthRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  monthLabel: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },

  monthText: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 12,
    marginTop: 3,
  },

  percentageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.15)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    gap: 5,
  },

  percentage: {
    fontSize: 14,
    fontWeight: '700',
  },

  summaryRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },

  summaryCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C1C24',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },

  summaryIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },

  incomeIconBackground: {
    backgroundColor: 'rgba(110,231,168,0.12)',
  },

  expenseIconBackground: {
    backgroundColor: 'rgba(255,107,107,0.12)',
  },

  summaryInfo: {
    flex: 1,
  },

  summaryLabel: {
    color: '#A7A7B3',
    fontSize: 11,
    fontWeight: '500',
  },

  summaryValue: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 2,
  },

  incomeValue: {
    color: '#6EE7A8',
  },

  expenseValue: {
    color: '#FF6B6B',
  },

  summaryPeriod: {
    color: '#696975',
    fontSize: 9,
    marginTop: 2,
  },

  recurringCard: {
    backgroundColor: '#19172A',
    borderRadius: 18,
    padding: 18,
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#34304F',
  },

  recurringHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  recurringTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  recurringSubtitle: {
    color: '#9296A5',
    fontSize: 12,
    marginTop: 4,
  },

  recurringIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#30284C',
    alignItems: 'center',
    justifyContent: 'center',
  },

  recurringAmount: {
    color: '#A78BFA',
    fontSize: 29,
    fontWeight: '700',
    marginTop: 16,
  },

  recurringFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#34304F',
  },

  recurringCount: {
    color: '#9296A5',
    fontSize: 12,
  },

  manageRecurringButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  manageRecurringText: {
    color: '#A78BFA',
    fontSize: 13,
    fontWeight: '700',
  },

  transactionsSection: {
    marginTop: 28,
  },

  transactionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },

  transactionsTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },

  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },

  seeAllText: {
    color: '#8B7CFF',
    fontSize: 13,
    fontWeight: '600',
  },

  transactionsList: {
    overflow: 'hidden',
    borderRadius: 18,
  },

  emptyTransactions: {
    backgroundColor: '#1C1C24',
    borderRadius: 18,
    alignItems: 'center',
    paddingVertical: 28,
    paddingHorizontal: 20,
  },

  emptyIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#24242E',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },

  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },

  emptyText: {
    color: '#777783',
    fontSize: 11,
    marginTop: 4,
    textAlign: 'center',
  },
});
