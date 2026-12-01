
import TransactionItem from '@/components/TransactionItems';
import {
  getTransactions,
  type Transaction,
} from '@/services/transactions';
import { colors, globalStyles } from '@/styles/global';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

// Categorias disponíveis
const categories = [
  { id: 'all', name: 'Todas as categorias' },
  { id: 'food', name: 'Alimentação' },
  { id: 'transport', name: 'Transporte' },
  { id: 'transaction', name: 'Transação' },
  { id: 'leisure', name: 'Lazer' },
  { id: 'health', name: 'Saúde' },
  { id: 'education', name: 'Educação' },
  { id: 'shopping', name: 'Compras' },
  { id: 'bills', name: 'Contas' },
  { id: 'savings', name: 'Poupanças' },
  { id: 'other', name: 'Outros' },
];

export default function TransactionsScreen() {
  // Filtro de tipo
  const [filtro, setFiltro] = useState('all');

  // Filtro de categoria
  const [categoria, setCategoria] = useState('all');

  // Visibilidade do seletor
  const [categoryModalVisible, setCategoryModalVisible] =
    useState(false);

  // Todas as transações
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // Categoria selecionada
  const selectedCategory = categories.find(
    (item) => item.id === categoria
  );

  // -------------------- Carregar transações

  const loadTransactions = useCallback(async () => {
    try {
      const data = await getTransactions();

      // Ordenar da data mais recente para a mais antiga
      const sortedTransactions = [...data].sort((a, b) => {
        return (
          new Date(`${b.date.slice(0, 10)}T00:00:00`).getTime() -
          new Date(`${a.date.slice(0, 10)}T00:00:00`).getTime()
        );
      });

      setTransactions(sortedTransactions);
    } catch (error) {
      console.error('Erro ao carregar transações:', error);
    }
  }, []);

  // Atualiza as transações sempre que entramos nesta página
  useFocusEffect(
    useCallback(() => {
      loadTransactions();
    }, [loadTransactions])
  );

  // -------------------- Filtrar transações

  const filteredTransactions = transactions.filter((transaction) => {
    // Filtro de tipo
    const matchesType =
      filtro === 'all' || transaction.type === filtro;

    // Filtro de categoria
    const matchesCategory =
      categoria === 'all' ||
      transaction.category.trim().toLowerCase() ===
        categoria.toLowerCase();

    return matchesType && matchesCategory;
  });

  // -------------------- Agrupar por mês

  const groupedTransactions = filteredTransactions.reduce(
    (groups, transaction) => {
      const date = new Date(`${transaction.date.slice(0, 10)}T00:00:00`);

      const month = date.toLocaleDateString('pt-PT', {
        month: 'long',
        year: 'numeric',
      });

      if (!groups[month]) {
        groups[month] = [];
      }

      groups[month].push(transaction);

      return groups;
    },
    {} as Record<string, Transaction[]>
  );

  return (
    <>
      <ScrollView
        style={globalStyles.container}
        contentContainerStyle={{ paddingBottom: 30 }}
      >
        {/* Título */}

        <Text
          style={[
            globalStyles.sectionTitle,
            { marginTop: 40 },
          ]}
        >
          Transações
        </Text>

        {/* Filtros */}

        <View style={styles.filterContainer}>
          {/* Tudo */}

          <Pressable
            style={[
              styles.transactionButton,
              filtro === 'all' &&
                styles.transactionButtonSelected,
            ]}
            onPress={() => setFiltro('all')}
          >
            <Text
              style={[
                styles.transactionButtonText,
                filtro === 'all' &&
                  styles.transactionButtonTextSelected,
              ]}
            >
              Tudo
            </Text>
          </Pressable>

          {/* Despesas */}

          <Pressable
            style={[
              styles.transactionButton,
              filtro === 'despesa' &&
                styles.transactionButtonSelected,
            ]}
            onPress={() => setFiltro('despesa')}
          >
            <View style={styles.buttonContent}>
              <View style={styles.expenseDot} />

              <Text
                style={[
                  styles.transactionButtonText,
                  filtro === 'despesa' &&
                    styles.transactionButtonTextSelected,
                ]}
              >
                Despesas
              </Text>
            </View>
          </Pressable>

          {/* Receitas */}

          <Pressable
            style={[
              styles.transactionButton,
              filtro === 'receita' &&
                styles.transactionButtonSelected,
            ]}
            onPress={() => setFiltro('receita')}
          >
            <View style={styles.buttonContent}>
              <View style={styles.incomeDot} />

              <Text
                style={[
                  styles.transactionButtonText,
                  filtro === 'receita' &&
                    styles.transactionButtonTextSelected,
                ]}
              >
                Receitas
              </Text>
            </View>
          </Pressable>

          {/* Seletor de categorias */}

          <Pressable
            style={[
              styles.categoryButton,
              categoria !== 'all' && styles.categoryButtonSelected,
            ]}
            onPress={() => setCategoryModalVisible(true)}
          >
            <Ionicons
              name="funnel-outline"
              size={19}
              color={
                categoria !== 'all'
                  ? colors.white
                  : colors.textSecondary
              }
            />
          </Pressable>
        </View>

        {/* Lista de transações */}

        <View>
          {filteredTransactions.length === 0 ? (
            <Text style={globalStyles.empty}>
              Ainda não existem transações com estes filtros.
            </Text>
          ) : (
            Object.entries(groupedTransactions).map(
              ([month, monthTransactions]) => (
                <View
                  key={month}
                  style={styles.monthSection}
                >
                  {/* Nome do mês */}

                  <Text style={styles.monthTitle}>
                    {month}
                  </Text>

                  {/* Card das transações */}

                  <View style={styles.monthCard}>
                    {monthTransactions.map((transaction) => (
                      <TransactionItem
                        key={transaction.id}
                        id={transaction.id}
                        type={transaction.type}
                        value={transaction.value}
                        category={transaction.category}
                        description={transaction.description}
                        date={transaction.date}
                        createdAt={transaction.createdAt}
                        onDelete={loadTransactions}
                      />
                    ))}
                  </View>
                </View>
              )
            )
          )}
        </View>
      </ScrollView>

      {/* Modal de seleção de categorias */}

      <Modal
        visible={categoryModalVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setCategoryModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          {/* Fundo para fechar */}

          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setCategoryModalVisible(false)}
          />

          {/* Caixa de categorias */}

          <View style={styles.categoryModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Filtrar por categoria
              </Text>

              <Pressable
                onPress={() => setCategoryModalVisible(false)}
                style={styles.closeButton}
              >
                <Ionicons
                  name="close"
                  size={21}
                  color={colors.textSecondary}
                />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              style={styles.categoryList}
            >
              {categories.map((item) => {
                const selected = categoria === item.id;

                return (
                  <Pressable
                    key={item.id}
                    style={[
                      styles.categoryOption,
                      selected && styles.categoryOptionSelected,
                    ]}
                    onPress={() => {
                      setCategoria(item.id);
                      setCategoryModalVisible(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.categoryOptionText,
                        selected &&
                          styles.categoryOptionTextSelected,
                      ]}
                    >
                      {item.name}
                    </Text>

                    {selected && (
                      <Ionicons
                        name="checkmark"
                        size={20}
                        color={colors.primaryLight}
                      />
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Limpar filtro */}

            <Pressable
              style={styles.clearCategoryButton}
              onPress={() => {
                setCategoria('all');
                setCategoryModalVisible(false);
              }}
            >
              <Text style={styles.clearCategoryText}>
                Limpar filtro de categoria
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  // Filtros

  filterContainer: {
    flexDirection: 'row',
    width: '100%',
    gap: 6,
    marginTop: 8,
    marginBottom: 15,
    alignItems: 'center',
  },

  transactionButton: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceLight,
  },

  transactionButtonSelected: {
    backgroundColor: colors.primary,
  },

  transactionButtonText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },

  transactionButtonTextSelected: {
    color: colors.white,
  },

  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  expenseDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.expense,
  },

  incomeDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.income,
  },

  // Botão de categoria

  categoryButton: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: colors.surfaceLight,
  },

  categoryButtonSelected: {
    backgroundColor: colors.primary,
  },

  categoryButtonText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
    flexShrink: 1,
  },

  categoryButtonTextSelected: {
    color: colors.white,
  },

  // Meses

  monthSection: {
    marginTop: 20,
  },

  monthTitle: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
    textTransform: 'capitalize',
  },

  monthCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    marginHorizontal: -10,
    overflow: 'hidden',
  },

  // Modal de categorias

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 25,
  },

  categoryModal: {
    width: '100%',
    maxHeight: '75%',
    backgroundColor: colors.surface,
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },

  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
  },

  modalTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: 'bold',
  },

  closeButton: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: colors.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  categoryList: {
    flexGrow: 0,
  },

  categoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 5,
  },

  categoryOptionSelected: {
    backgroundColor: colors.surfaceLight,
  },

  categoryOptionText: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: '500',
  },

  categoryOptionTextSelected: {
    color: colors.primaryLight,
    fontWeight: '700',
  },

  clearCategoryButton: {
    marginTop: 12,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: colors.surfaceLight,
  },

  clearCategoryText: {
    color: colors.primaryLight,
    fontSize: 13,
    fontWeight: '600',
  },
});
