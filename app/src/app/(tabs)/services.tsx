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

interface Service {
  id: number;
  description: string;
  vehicle: string;
  price: number;
  status: string;
  created_at: string;
}

export default function ServicesScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [description, setDescription] = useState("");
  const [vehicle, setVehicle] = useState("");
  const [price, setPrice] = useState("");
  const queryClient = useQueryClient();

  const { data: servicesData, refetch } = useQuery({
    queryKey: ["services"],
    queryFn: async () => {
      const response = await api.get("/services");
      return response.data.data || response.data;
    },
  });

  const services = servicesData?.services || [];

  const createMutation = useMutation({
    mutationFn: async (data: { description: string; vehicle: string; price: number }) => {
      return await api.post("/services", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["services"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setModalVisible(false);
      setDescription("");
      setVehicle("");
      setPrice("");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return await api.delete(`/services/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["services"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });

  async function handleRefresh() {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }

  function handleAddService() {
    if (!description.trim() || !vehicle.trim() || !price.trim()) {
      Alert.alert("Erro", "Preencha todos os campos");
      return;
    }
    createMutation.mutate({
      description,
      vehicle,
      price: parseFloat(price.replace(",", ".")),
    });
  }

  function handleDeleteService(id: number) {
    Alert.alert("Confirmar", "Deseja excluir este serviço?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Excluir", style: "destructive", onPress: () => deleteMutation.mutate(id) },
    ]);
  }

  return (
    <LinearGradient colors={["#0f172a", "#1e293b"]} className="flex-1">
      <View className="flex-row items-center justify-between px-4 pt-14 pb-4">
        <Text className="text-text-primary text-2xl font-bold">Serviços</Text>
        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          className="bg-accent rounded-xl px-4 py-2 flex-row items-center"
        >
          <Ionicons name="add" size={20} color="white" />
          <Text className="text-white font-semibold ml-1">Novo</Text>
        </TouchableOpacity>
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
        {services.length === 0 ? (
          <View className="items-center justify-center py-12">
            <Ionicons name="construct-outline" size={48} color="#64748b" />
            <Text className="text-text-secondary mt-4">Nenhum serviço cadastrado</Text>
          </View>
        ) : (
          services.map((service: Service, index: number) => (
            <View
              key={service.id}
              className="bg-secondary/80 rounded-2xl p-4 mb-3 border border-tertiary/30"
            >
              <View className="flex-row items-start justify-between">
                <View className="flex-1">
                  <Text className="text-text-primary font-semibold text-lg">
                    {service.description}
                  </Text>
                  <View className="flex-row items-center mt-1">
                    <Ionicons name="car" size={14} color="#64748b" />
                    <Text className="text-text-secondary text-sm ml-1">
                      {service.vehicle}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  onPress={() => handleDeleteService(service.id)}
                  className="p-2"
                >
                  <Ionicons name="trash-outline" size={20} color="#ef4444" />
                </TouchableOpacity>
              </View>
              <View className="flex-row items-center justify-between mt-3 pt-3 border-t border-tertiary/30">
                <Text className="text-success font-bold text-lg">
                  R$ {service.price.toFixed(2).replace(".", ",")}
                </Text>
                <Text className="text-text-secondary text-xs">
                  {new Date(service.created_at).toLocaleDateString("pt-BR")}
                </Text>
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
                Novo Serviço
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#cbd5e1" />
              </TouchableOpacity>
            </View>

            <View className="mb-4">
              <Text className="text-text-secondary text-sm mb-2">Descrição</Text>
              <TextInput
                className="bg-tertiary rounded-xl px-4 py-3 text-text-primary"
                placeholder="Ex: Troca de óleo"
                placeholderTextColor="#64748b"
                value={description}
                onChangeText={setDescription}
              />
            </View>

            <View className="mb-4">
              <Text className="text-text-secondary text-sm mb-2">Veículo</Text>
              <TextInput
                className="bg-tertiary rounded-xl px-4 py-3 text-text-primary"
                placeholder="Ex: Honda Civic 2020"
                placeholderTextColor="#64748b"
                value={vehicle}
                onChangeText={setVehicle}
              />
            </View>

            <View className="mb-6">
              <Text className="text-text-secondary text-sm mb-2">Valor (R$)</Text>
              <TextInput
                className="bg-tertiary rounded-xl px-4 py-3 text-text-primary"
                placeholder="0,00"
                placeholderTextColor="#64748b"
                value={price}
                onChangeText={setPrice}
                keyboardType="decimal-pad"
              />
            </View>

            <TouchableOpacity
              onPress={handleAddService}
              disabled={createMutation.isPending}
            >
              <LinearGradient
                colors={["#3b82f6", "#2563eb"]}
                className="rounded-xl py-4 items-center"
              >
                <Text className="text-white font-semibold text-lg">
                  {createMutation.isPending ? "Salvando..." : "Salvar Serviço"}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}