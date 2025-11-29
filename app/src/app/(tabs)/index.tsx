import { View, Text, ScrollView, RefreshControl, TouchableOpacity } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";

interface DashboardStats {
  activeServicesCount: number;
  totalRevenue: number;
  totalExpenses: number;
  totalProfit: number;
  withdrawals: {
    part1: number;
    part2: number;
  };
  partNames: {
    part1: string;
    part2: string;
  };
}

function StatCard({
  title,
  value,
  icon,
  color,
  isCurrency = false,
}: {
  title: string;
  value: number;
  icon: string;
  color: string;
  isCurrency?: boolean;
}) {
  const formattedValue = isCurrency
    ? `R$ ${value.toFixed(2).replace(".", ",")}`
    : value.toString();

  return (
    <View className="bg-secondary/80 rounded-2xl p-4 border border-tertiary/30 flex-1 min-w-[45%] mb-3">
      <View className="flex-row items-center justify-between mb-2">
        <View
          className="w-10 h-10 rounded-xl items-center justify-center"
          style={{ backgroundColor: color + "20" }}
        >
          <Ionicons name={icon as any} size={20} color={color} />
        </View>
      </View>
      <Text className="text-text-secondary text-sm">{title}</Text>
      <Text className="text-text-primary text-xl font-bold">{formattedValue}</Text>
    </View>
  );
}

export default function DashboardScreen() {
  const { user, logout } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  const { data: stats, refetch } = useQuery<DashboardStats>({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const response = await api.get("/dashboard");
      return response.data;
    },
    placeholderData: {
      activeServicesCount: 0,
      totalRevenue: 0,
      totalExpenses: 0,
      totalProfit: 0,
      withdrawals: { part1: 0, part2: 0 },
      partNames: { part1: "Instalador", part2: "Oficina" },
    },
  });

  async function handleRefresh() {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }

  return (
    <LinearGradient colors={["#0f172a", "#1e293b"]} className="flex-1">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#3b82f6"
          />
        }
      >
        <View className="flex-row items-center justify-between mb-6 pt-12">
          <View>
            <Text className="text-text-secondary text-sm">Olá,</Text>
            <Text className="text-text-primary text-2xl font-bold">
              {user?.name || "Usuário"}
            </Text>
          </View>
          <TouchableOpacity
            onPress={logout}
            className="w-10 h-10 bg-tertiary rounded-xl items-center justify-center"
          >
            <Ionicons name="log-out" size={20} color="#cbd5e1" />
          </TouchableOpacity>
        </View>

        <View className="mb-6">
          <LinearGradient
            colors={["#3b82f6", "#8b5cf6"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className="rounded-2xl p-5"
          >
            <Text className="text-white/80 text-sm mb-1">Lucro Total</Text>
            <Text className="text-white text-3xl font-bold">
              R$ {(stats?.totalProfit || 0).toFixed(2).replace(".", ",")}
            </Text>
            <View className="flex-row items-center mt-3">
              <Ionicons name="trending-up" size={16} color="white" />
              <Text className="text-white/80 text-sm ml-2">
                {stats?.activeServicesCount || 0} serviços ativos
              </Text>
            </View>
          </LinearGradient>
        </View>

        <Text className="text-text-primary text-lg font-semibold mb-4">
          Resumo
        </Text>

        <View className="flex-row flex-wrap justify-between">
          <StatCard
            title="Serviços Ativos"
            value={stats?.activeServicesCount || 0}
            icon="construct"
            color="#3b82f6"
          />
          <StatCard
            title="Receita Total"
            value={stats?.totalRevenue || 0}
            icon="cash"
            color="#10b981"
            isCurrency
          />
          <StatCard
            title={stats?.partNames?.part1 || "Instalador"}
            value={stats?.withdrawals?.part1 || 0}
            icon="person"
            color="#f59e0b"
            isCurrency
          />
          <StatCard
            title="Despesas"
            value={stats?.totalExpenses || 0}
            icon="wallet"
            color="#ef4444"
            isCurrency
          />
        </View>
      </ScrollView>
    </LinearGradient>
  );
}
