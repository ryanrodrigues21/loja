import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../services/api";

interface Expense {
  id: number;
  description: string;
  amount: number;
  date: string;
  status: string;
  created_at: string;
}

export default function ExpensesScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const queryClient = useQueryClient();

  const { data: expensesData, refetch } = useQuery({
    queryKey: ["expenses"],
    queryFn: async () => {
      const response = await api.get("/expenses");
      return response.data.data || response.data;
    },
  });

  const expenses = expensesData?.expenses || [];

  const createMutation = useMutation({
    mutationFn: async (data: { description: string; amount: number; date: string }) => {
      return await api.post("/expenses", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setModalVisible(false);
      setDescription("");
      setAmount("");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return await api.delete(`/expenses/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });

  async function handleRefresh() {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }

  function handleAddExpense() {
    if (!description.trim() || !amount.trim()) {
      Alert.alert("Erro", "Preencha todos os campos");
      return;
    }
    createMutation.mutate({
      description,
      amount: parseFloat(amount.replace(",", ".")),
      date: new Date().toISOString().split("T")[0],
    });
  }

  function handleDeleteExpense(id: number) {
    Alert.alert("Confirmar", "Deseja excluir esta despesa?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Excluir", style: "destructive", onPress: () => deleteMutation.mutate(id) },
    ]);
  }

  const totalExpenses = expenses.reduce((sum: number, e: Expense) => sum + e.amount, 0);

  return (
    <LinearGradient colors={["#0f172a", "#1e293b"]} className="flex-1">
      <View className="flex-row items-center justify-between px-4 pt-14 pb-4">
        <Text className="text-text-primary text-2xl font-bold">Despesas</Text>
        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          className="bg-danger rounded-xl px-4 py-2 flex-row items-center"
        >
          <Ionicons name="add" size={20} color="white" />
          <Text className="text-white font-semibold ml-1">Nova</Text>
        </TouchableOpacity>
      </View>

      <View className="mx-4 mb-4 bg-danger/20 rounded-2xl p-4 border border-danger/30">
        <Text className="text-text-secondary text-sm">Total de Despesas</Text>
        <Text className="text-danger text-2xl font-bold">
          R$ {totalExpenses.toFixed(2).replace(".", ",")}
        </Text>
      </View>

      <ScrollView
        className="flex-1 px-4"
        contentContainerStyle={{ paddingBottom: 100 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#3b82f6"
          />
        }
      >
        {expenses.length === 0 ? (
          <View className="items-center justify-center py-12">
            <Ionicons name="wallet-outline" size={48} color="#64748b" />
            <Text className="text-text-secondary mt-4">Nenhuma despesa cadastrada</Text>
          </View>
        ) : (
          expenses.map((expense: Expense, index: number) => (
            <View
              key={expense.id}
              className="bg-secondary/80 rounded-2xl p-4 mb-3 border border-tertiary/30"
            >
              <View className="flex-row items-start justify-between">
                <View className="flex-1">
                  <Text className="text-text-primary font-semibold text-lg">
                    {expense.description}
                  </Text>
                  <Text className="text-text-secondary text-sm mt-1">
                    {new Date(expense.date).toLocaleDateString("pt-BR")}
                  </Text>
                </View>
                <View className="flex-row items-center">
                  <Text className="text-danger font-bold text-lg mr-3">
                    - R$ {expense.amount.toFixed(2).replace(".", ",")}
                  </Text>
                  <TouchableOpacity
                    onPress={() => handleDeleteExpense(expense.id)}
                    className="p-2"
                  >
                    <Ionicons name="trash-outline" size={20} color="#ef4444" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <Modal
        animationType="slide"
        transparent={true}  // ✅ CORRIGIDO
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1 bg-black/70 justify-end">
          <View className="bg-secondary rounded-t-3xl p-6">
            <View className="flex-row items-center justify-between mb-6">
              <Text className="text-text-primary text-xl font-bold">
                Nova Despesa
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#cbd5e1" />
              </TouchableOpacity>
            </View>

            <View className="mb-4">
              <Text className="text-text-secondary text-sm mb-2">Descrição</Text>
              <TextInput
                className="bg-tertiary rounded-xl px-4 py-3 text-text-primary"
                placeholder="Ex: Peças para o serviço"
                placeholderTextColor="#64748b"
                value={description}
                onChangeText={setDescription}
              />
            </View>

            <View className="mb-6">
              <Text className="text-text-secondary text-sm mb-2">Valor (R$)</Text>
              <TextInput
                className="bg-tertiary rounded-xl px-4 py-3 text-text-primary"
                placeholder="0,00"
                placeholderTextColor="#64748b"
                value={amount}
                onChangeText={setAmount}
                keyboardType="decimal-pad"
              />
            </View>

            <TouchableOpacity
              onPress={handleAddExpense}
              disabled={createMutation.isPending}
            >
              <LinearGradient
                colors={["#ef4444", "#dc2626"]}
                className="rounded-xl py-4 items-center"
              >
                <Text className="text-white font-semibold text-lg">
                  {createMutation.isPending ? "Salvando..." : "Salvar Despesa"}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}