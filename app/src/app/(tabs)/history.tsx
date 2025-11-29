import { useState } from "react";
import { View, Text, ScrollView, RefreshControl } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../services/api";

interface ClosedPeriod {
  id: number;
  total_services: number;
  total_value: number;
  total_expenses: number;
  net_total: number;
  period_start: string;
  period_end: string;
  created_at: string;
}

export default function HistoryScreen() {
  const [refreshing, setRefreshing] = useState(false);

  const { data: periodsData, refetch } = useQuery({
    queryKey: ["history"],
    queryFn: async () => {
      const response = await api.get("/dashboard/history");
      return response.data.data || response.data;
    },
  });

  const periods = periodsData?.services || [];

  async function handleRefresh() {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }

  return (
    <LinearGradient colors={["#0f172a", "#1e293b"]} className="flex-1">
      <View className="px-4 pt-14 pb-4">
        <Text className="text-text-primary text-2xl font-bold">Histórico</Text>
        <Text className="text-text-secondary text-sm">
          Histórico de serviços anteriores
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
        {periods.length === 0 ? (
          <View className="items-center justify-center py-12">
            <Ionicons name="time-outline" size={48} color="#64748b" />
            <Text className="text-text-secondary mt-4 text-center">
              Nenhum serviço no histórico ainda
            </Text>
          </View>
        ) : (
          periods.map((service: any, index: number) => (
            <View
              key={service.id}
              className="bg-secondary/80 rounded-2xl p-4 mb-3 border border-tertiary/30"
            >
              <View className="flex-row items-center justify-between mb-3">
                <View className="flex-row items-center flex-1">
                  <Ionicons name="calendar" size={16} color="#64748b" />
                  <Text className="text-text-secondary text-sm ml-2">
                    {new Date(service.created_at).toLocaleDateString("pt-BR")}
                  </Text>
                </View>
                <Text className={`font-bold ${service.status === 'completed' ? 'text-success' : 'text-warning'}`}>
                  {service.status === 'completed' ? 'Concluído' : service.status === 'cancelled' ? 'Cancelado' : 'Ativo'}
                </Text>
              </View>

              <Text className="text-text-primary font-semibold text-lg mb-2">
                {service.description}
              </Text>
              
              <View className="flex-row items-center mb-2">
                <Ionicons name="car" size={14} color="#64748b" />
                <Text className="text-text-secondary text-sm ml-1">
                  {service.vehicle}
                </Text>
              </View>

              <View className="flex-row justify-between mt-3 pt-3 border-t border-tertiary/30">
                <Text className="text-success font-bold text-lg">
                  R$ {service.price.toFixed(2).replace(".", ",")}
                </Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </LinearGradient>
  );
}