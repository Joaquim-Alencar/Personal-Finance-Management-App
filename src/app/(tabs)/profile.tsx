
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';

import {
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import Svg, {
  Circle,
  Line,
  Rect,
  Text as SvgText,
} from 'react-native-svg';

import {
  getTransactions,
  type Transaction,
} from '@/services/transactions';

import { categoryInfo } from '@/components/TransactionItems';

// ==================================================
// TIPOS
// ==================================================

type ExpensePeriod = 'month' | 'quarter' | 'year';

type MonthlyIncomeExpense = {
  month: string;
  income: number;
  expenses: number;
};

type CategoryExpense = {
  category: string;
  value: number;
};

type Insight = {
  id: string;
  type: 'warning' | 'success' | 'info';
  icon: string;
  title: string;
  message: string;
  suggestion: string;
};

const screenWidth = Dimensions.get('window').width;

// ==================================================
// FUNÇÕES AUXILIARES
// ==================================================

function getLocalDate(date: string): Date {
  return new Date(`${date.slice(0, 10)}T00:00:00`);
}

function getMonthKey(date: Date): string {
  return `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, '0')}`;
}

// ==================================================
// FORMATAR VALORES EM EUROS
// ==================================================

function formatMoney(value: number) {
  return `${value.toLocaleString('pt-PT', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })} €`;
}

// ==================================================
// CALCULAR DESPESAS POR CATEGORIA
// ==================================================

function calculateCategoryExpenses(
  transactions: Transaction[],
  period: ExpensePeriod
): CategoryExpense[] {
  const now = new Date();

  let startDate: Date;

  if (period === 'month') {
    startDate = new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    );
  } else if (period === 'quarter') {
    startDate = new Date(
      now.getFullYear(),
      now.getMonth() - 2,
      1
    );
  } else {
    startDate = new Date(
      now.getFullYear(),
      0,
      1
    );
  }

  const totals: Record<string, number> = {};

  transactions.forEach((transaction) => {
    const date = getLocalDate(transaction.date);

    if (
      transaction.type !== 'despesa' ||
      date < startDate ||
      date > now
    ) {
      return;
    }

    const category = transaction.category.toLowerCase();

    totals[category] =
      (totals[category] ?? 0) + transaction.value;
  });

  return Object.entries(totals)
    .map(([category, value]) => ({
      category,
      value,
    }))
    .sort((a, b) => b.value - a.value);
}

// ==================================================
// CALCULAR RECEITAS E DESPESAS DOS ÚLTIMOS 6 MESES
// ==================================================

function calculateMonthlyIncomeExpenses(
  transactions: Transaction[]
): MonthlyIncomeExpense[] {
  const now = new Date();

  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(
      now.getFullYear(),
      now.getMonth() - 5 + index,
      1
    );

    return {
      key: getMonthKey(date),
      month: date.toLocaleDateString('pt-PT', {
        month: 'short',
      }),
      income: 0,
      expenses: 0,
    };
  });

  const monthMap = new Map(
    months.map((month) => [month.key, month])
  );

  transactions.forEach((transaction) => {
    const date = getLocalDate(transaction.date);
    const month = monthMap.get(getMonthKey(date));

    if (!month) return;

    if (transaction.type === 'receita') {
      month.income += transaction.value;
    } else {
      month.expenses += transaction.value;
    }
  });

  return months.map(({ month, income, expenses }) => ({
    month,
    income,
    expenses,
  }));
}

// ==================================================
// CALCULAR SUGESTÕES INTELIGENTES
// ==================================================

function calculateFinancialInsights(
  transactions: Transaction[]
): Insight[] {
  const now = new Date();

  const currentMonthTransactions = transactions.filter(
    (transaction) => {
      const date = getLocalDate(transaction.date);

      return (
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear()
      );
    }
  );

  const income = currentMonthTransactions
    .filter((transaction) => transaction.type === 'receita')
    .reduce((sum, transaction) => sum + transaction.value, 0);

  const expenses = currentMonthTransactions
    .filter((transaction) => transaction.type === 'despesa')
    .reduce((sum, transaction) => sum + transaction.value, 0);

  const insights: Insight[] = [];

  if (currentMonthTransactions.length === 0) {
    return [];
  }

  if (income > expenses) {
    insights.push({
      id: 'balance',
      type: 'success',
      icon: 'trending-up',
      title: 'Bom controlo financeiro!',
      message: `Tens um saldo positivo de ${formatMoney(income - expenses)} este mês.`,
      suggestion:
        'Continua a acompanhar as tuas despesas e mantém este equilíbrio.',
    });
  } else if (expenses > income) {
    insights.push({
      id: 'balance',
      type: 'warning',
      icon: 'trending-down',
      title: 'Atenção ao teu saldo',
      message: `As tuas despesas ultrapassam as receitas em ${formatMoney(expenses - income)}.`,
      suggestion:
        'Analisa as tuas despesas e identifica onde podes poupar.',
    });
  }

  if (expenses > 0) {
    const categoryTotals = calculateCategoryExpenses(
      currentMonthTransactions,
      'month'
    );

    const highestCategory = categoryTotals[0];

    if (highestCategory) {
      const category =
        categoryInfo[highestCategory.category] ??
        categoryInfo.other;

      insights.push({
        id: 'expenses',
        type: 'info',
        icon: 'pie-chart',
        title: 'Principal categoria de despesas',
        message: `${category.name} representa a tua maior despesa, com ${formatMoney(highestCategory.value)}.`,
        suggestion:
          'Acompanha esta categoria para perceberes se consegues reduzir os gastos.',
      });
    }
  }

  return insights;
}

// ==================================================
// GRÁFICO PERSONALIZADO: RECEITAS VS DESPESAS
// ==================================================

function IncomeExpenseChart({
  data,
}: {
  data: MonthlyIncomeExpense[];
}) {
  const width = screenWidth - 72;
  const height = 250;

  const plotLeft = 65;
  const plotRight = width - 10;
  const plotTop = 15;
  const plotBottom = 205;

  const plotWidth = plotRight - plotLeft;
  const plotHeight = plotBottom - plotTop;

  const maxValue = Math.max(
    ...data.flatMap((item) => [
      item.income,
      item.expenses,
    ]),
    1
  );

  const rawStep = maxValue / 4;

  const magnitude = Math.pow(
    10,
    Math.floor(Math.log10(rawStep))
  );

  const normalizedStep = rawStep / magnitude;

  let niceStep: number;

  if (normalizedStep <= 1) {
    niceStep = 1;
  } else if (normalizedStep <= 2) {
    niceStep = 2;
  } else if (normalizedStep <= 5) {
    niceStep = 5;
  } else {
    niceStep = 10;
  }

  const maxScale = niceStep * magnitude * 4;

  const barWidth = Math.min(
    14,
    (plotWidth / Math.max(data.length, 1)) * 0.28
  );

  const barGap = 4;

  const getBarHeight = (value: number) =>
    (value / maxScale) * plotHeight;

  const formatAxisValue = (value: number) =>
    `${value.toLocaleString('pt-PT')} €`;

  return (
    <Svg width={width} height={height}>
      {[0, 1, 2, 3, 4].map((index) => {
        const value = (maxScale / 4) * index;

        const y =
          plotBottom - (plotHeight / 4) * index;

        return (
          <React.Fragment key={index}>
            <Line
              x1={plotLeft}
              y1={y}
              x2={plotRight}
              y2={y}
              stroke="#292D38"
              strokeWidth={1}
            />

            <SvgText
              x={plotLeft - 8}
              y={y + 4}
              fontSize={10}
              fill="#9296A5"
              textAnchor="end"
            >
              {formatAxisValue(value)}
            </SvgText>
          </React.Fragment>
        );
      })}

      {data.map((item, index) => {
        const slotWidth = plotWidth / data.length;

        const centerX =
          plotLeft +
          slotWidth * index +
          slotWidth / 2;

        const incomeHeight = getBarHeight(item.income);
        const expenseHeight = getBarHeight(item.expenses);

        const incomeX =
          centerX - barGap / 2 - barWidth;

        const expenseX =
          centerX + barGap / 2;

        return (
          <React.Fragment key={`${item.month}-${index}`}>
            <Rect
              x={incomeX}
              y={plotBottom - incomeHeight}
              width={barWidth}
              height={Math.max(incomeHeight, 0)}
              rx={4}
              fill="#35A9F5"
            />

            <Rect
              x={expenseX}
              y={plotBottom - expenseHeight}
              width={barWidth}
              height={Math.max(expenseHeight, 0)}
              rx={4}
              fill="#FF626E"
            />

            <SvgText
              x={centerX}
              y={plotBottom + 24}
              fontSize={10}
              fill="#9296A5"
              textAnchor="middle"
            >
              {item.month}
            </SvgText>
          </React.Fragment>
        );
      })}
    </Svg>
  );
}

// ==================================================
// GRÁFICO CIRCULAR: DESPESAS POR CATEGORIA
// ==================================================

function CategoryDonut({
  data,
}: {
  data: CategoryExpense[];
}) {
  const total = data.reduce(
    (sum, item) => sum + item.value,
    0
  );

  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const gap = 8;

  const center = 150;
  const labelRadius = 117;
  const leftLabelRadius = 132;

  return (
    <View>
      <View style={styles.donutContainer}>
        <Svg
          width={300}
          height={300}
          viewBox="0 0 300 300"
        >
          {total > 0 &&
            data.map((item, index) => {
              const previousTotal = data
                .slice(0, index)
                .reduce(
                  (sum, category) =>
                    sum + category.value,
                  0
                );

              const fraction = item.value / total;

              const segmentLength = Math.max(
                fraction * circumference - gap,
                0
              );

              const offset =
                (previousTotal / total) *
                circumference;

              const category =
                categoryInfo[item.category.toLowerCase()] ??
                categoryInfo.other;

              const middleAngle =
                -90 +
                ((previousTotal + item.value / 2) / total) * 360;

              const angleInRadians =
                (middleAngle * Math.PI) / 180;

              const currentLabelRadius =
                Math.cos(angleInRadians) < 0
                  ? leftLabelRadius
                  : labelRadius;

              const labelX =
                center +
                currentLabelRadius * Math.cos(angleInRadians);

              const labelY =
                center +
                currentLabelRadius * Math.sin(angleInRadians);

              const percentage = Math.round(fraction * 100);

              return (
                <React.Fragment key={`${item.category}-${index}`}>
                  <Circle
                    cx={center}
                    cy={center}
                    r={radius}
                    stroke={category.color}
                    strokeWidth={17}
                    fill="none"
                    strokeDasharray={`${segmentLength} ${circumference - segmentLength}`}
                    strokeDashoffset={-offset}
                    strokeLinecap="butt"
                    rotation={-90}
                    origin={`${center}, ${center}`}
                  />

                  <SvgText
                    x={labelX}
                    y={labelY + 4}
                    fontSize={12}
                    fontWeight="bold"
                    fill={category.color}
                    textAnchor="middle"
                  >
                    {percentage}%
                  </SvgText>
                </React.Fragment>
              );
            })}

          <SvgText
            x={center}
            y={center + 10}
            fontSize={27}
            fontWeight="bold"
            fill="#FFFFFF"
            textAnchor="middle"
          >
            {formatMoney(total)}
          </SvgText>
        </Svg>
      </View>

      {data.length > 0 ? (
        <View style={styles.categoryList}>
          {data.map((item) => {
            const percentage =
              total > 0
                ? (item.value / total) * 100
                : 0;

            const category =
              categoryInfo[item.category.toLowerCase()] ??
              categoryInfo.other;

            return (
              <View
                key={item.category}
                style={styles.categoryRow}
              >
                <View style={styles.categoryNameContainer}>
                  <View
                    style={[
                      styles.categoryDot,
                      {
                        backgroundColor: category.color,
                      },
                    ]}
                  />

                  <Text style={styles.categoryName}>
                    {category.name}
                  </Text>
                </View>

                <Text style={styles.categoryPercentage}>
                  {Math.round(percentage)}%
                </Text>

                <Text style={styles.categoryValue}>
                  {formatMoney(item.value)}
                </Text>
              </View>
            );
          })}
        </View>
      ) : (
        <Text style={styles.emptyText}>
          Ainda não existem despesas neste período.
        </Text>
      )}
    </View>
  );
}

// ==================================================
// SUGESTÕES INTELIGENTES
// ==================================================

function FinancialInsights({
  data,
}: {
  data: Insight[];
}) {
  const getInsightColor = (type: Insight['type']) => {
    switch (type) {
      case 'warning':
        return '#FF9F43';
      case 'success':
        return '#35D07F';
      default:
        return '#8175FF';
    }
  };

  const iconMap: Record<
    string,
    keyof typeof Ionicons.glyphMap
  > = {
    'trending-up': 'trending-up-outline',
    'trending-down': 'trending-down-outline',
    wallet: 'wallet-outline',
    'pie-chart': 'pie-chart-outline',
    'piggy-bank': 'wallet-outline',
    target: 'flag-outline',
  };

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>
        Sugestões inteligentes
      </Text>

      <Text style={styles.description}>
        Algumas ideias para acompanhares melhor as tuas finanças.
      </Text>

      {data.length > 0 ? (
        <View style={styles.insightsList}>
          {data.map((insight) => {
            const color =
              insight.id === 'expenses'
                ? '#8175FF'
                : getInsightColor(insight.type);

            return (
              <View
                key={insight.id}
                style={styles.insightCard}
              >
                <View style={styles.insightHeader}>
                  <View
                    style={[
                      styles.insightIcon,
                      { backgroundColor: `${color}20` },
                    ]}
                  >
                    <Ionicons
                      name={
                        iconMap[insight.icon] ??
                        'bulb-outline'
                      }
                      size={22}
                      color={color}
                    />
                  </View>

                  <Text style={styles.insightTitle}>
                    {insight.title}
                  </Text>
                </View>

                <Text
                  style={[
                    styles.insightMessage,
                    { color },
                  ]}
                >
                  {insight.message}
                </Text>

                <Text style={styles.insightSuggestion}>
                  {insight.suggestion}
                </Text>
              </View>
            );
          })}
        </View>
      ) : (
        <Text style={styles.emptyText}>
          Regista algumas transações para começares a receber sugestões.
        </Text>
      )}
    </View>
  );
}

// ==================================================
// COMPONENTE PRINCIPAL
// ==================================================

export default function Profile() {
  const [categoryExpenses, setCategoryExpenses] =
    useState<CategoryExpense[]>([]);

  const [incomeExpenses, setIncomeExpenses] =
    useState<MonthlyIncomeExpense[]>([]);

  const [insights, setInsights] =
    useState<Insight[]>([]);

  const [selectedPeriod, setSelectedPeriod] =
    useState<ExpensePeriod>('month');

  const [loading, setLoading] = useState(true);

  // CARREGAR DADOS DO SUPABASE

  const loadChartData = useCallback(async () => {
    try {
      setLoading(true);

      const transactions = await getTransactions();

      setCategoryExpenses(
        calculateCategoryExpenses(
          transactions,
          selectedPeriod
        )
      );

      setIncomeExpenses(
        calculateMonthlyIncomeExpenses(transactions)
      );

      setInsights(
        calculateFinancialInsights(transactions)
      );
    } catch (error) {
      console.error(
        'Erro ao carregar os dados das estatísticas:',
        error
      );
    } finally {
      setLoading(false);
    }
  }, [selectedPeriod]);

  // ATUALIZAR AO ENTRAR NO SEPARADOR
  // E QUANDO MUDAR O PERÍODO

  useFocusEffect(
    useCallback(() => {
      loadChartData();
    }, [loadChartData])
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.title}>
        Estatísticas
      </Text>

      <Text style={styles.subtitle}>
        Acompanha a evolução das tuas despesas.
      </Text>

      {loading ? (
        <Text style={styles.emptyText}>
          A carregar estatísticas...
        </Text>
      ) : (
        <>
          {/* RECEITAS VS DESPESAS */}

          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              Receitas vs Despesas
            </Text>

            <Text style={styles.description}>
              Comparação dos últimos 6 meses
            </Text>

            <View style={styles.legendContainer}>
              <View style={styles.legendItem}>
                <View style={styles.incomeColor} />

                <Text style={styles.legendText}>
                  Receitas
                </Text>
              </View>

              <View style={styles.legendItem}>
                <View style={styles.expenseColor} />

                <Text style={styles.legendText}>
                  Despesas
                </Text>
              </View>
            </View>

            {incomeExpenses.some(
              (item) => item.income > 0 || item.expenses > 0
            ) ? (
              <View style={styles.customChart}>
                <IncomeExpenseChart
                  data={incomeExpenses}
                />
              </View>
            ) : (
              <Text style={styles.emptyText}>
                Ainda não existem dados para comparar.
              </Text>
            )}
          </View>

          {/* DESPESAS POR CATEGORIA */}

          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              Despesas por categoria
            </Text>

            <Text style={styles.description}>
              Distribuição das tuas despesas
            </Text>

            <View style={styles.periodContainer}>
              {([
                { value: 'month', label: 'Mês' },
                { value: 'quarter', label: 'Trimestre' },
                { value: 'year', label: 'Ano' },
              ] as const).map((period) => (
                <Pressable
                  key={period.value}
                  onPress={() =>
                    setSelectedPeriod(period.value)
                  }
                  style={[
                    styles.periodButton,
                    selectedPeriod === period.value &&
                      styles.periodButtonActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.periodText,
                      selectedPeriod === period.value &&
                        styles.periodTextActive,
                    ]}
                  >
                    {period.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <CategoryDonut
              data={categoryExpenses}
            />
          </View>

          {/* SUGESTÕES INTELIGENTES */}

          <FinancialInsights data={insights} />
        </>
      )}
    </ScrollView>
  );
}

// ==================================================
// ESTILOS
// ==================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#080A10',
  },

  content: {
    padding: 20,
    paddingBottom: 40,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: 'bold',
    marginTop: 15,
  },

  subtitle: {
    color: '#9296A5',
    fontSize: 14,
    marginTop: 6,
    marginBottom: 20,
  },

  card: {
    backgroundColor: '#12151D',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },

  cardTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },

  description: {
    color: '#9296A5',
    fontSize: 13,
    marginTop: 5,
  },

  // GRÁFICO DE RECEITAS E DESPESAS

  customChart: {
    marginTop: 15,
    alignItems: 'center',
  },

  legendContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 18,
    marginTop: 18,
  },

  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  incomeColor: {
    width: 10,
    height: 10,
    borderRadius: 3,
    backgroundColor: '#35A9F5',
  },

  expenseColor: {
    width: 10,
    height: 10,
    borderRadius: 3,
    backgroundColor: '#FF626E',
  },

  legendText: {
    color: '#9296A5',
    fontSize: 12,
  },

  // SELEÇÃO DO PERÍODO

  periodContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    backgroundColor: '#080A10',
    borderRadius: 20,
    padding: 4,
    marginTop: 20,
    marginBottom: 15,
  },

  periodButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 9,
    borderRadius: 16,
  },

  periodButtonActive: {
    backgroundColor: '#292633',
  },

  periodText: {
    color: '#9296A5',
    fontSize: 12,
    fontWeight: '500',
  },

  periodTextActive: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  // GRÁFICO CIRCULAR

  donutContainer: {
    width: 300,
    height: 300,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
  },

  // LISTA DE CATEGORIAS

  categoryList: {
    marginTop: 15,
    gap: 16,
  },

  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  categoryNameContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  categoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },

  categoryName: {
    color: '#D0D0D5',
    fontSize: 14,
  },

  categoryPercentage: {
    color: '#9296A5',
    fontSize: 13,
    width: 45,
    textAlign: 'right',
  },

  categoryValue: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
    width: 85,
    textAlign: 'right',
  },

  // SUGESTÕES INTELIGENTES

  insightsList: {
    marginTop: 18,
    gap: 12,
  },

  insightCard: {
    backgroundColor: '#191D28',
    borderRadius: 13,
    padding: 14,
    borderWidth: 1,
    borderColor: '#242836',
  },

  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    marginBottom: 12,
  },

  insightIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  insightTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
    flex: 1,
  },

  insightMessage: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 21,
  },

  insightSuggestion: {
    color: '#9296A5',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 7,
  },

  // OUTROS

  emptyText: {
    color: '#9296A5',
    fontSize: 14,
    marginTop: 20,
    textAlign: 'center',
  },
});
