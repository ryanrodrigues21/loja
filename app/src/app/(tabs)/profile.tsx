import { View, Text, ScrollView, TouchableOpacity, Alert } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../contexts/AuthContext";
import { useRouter } from "expo-router";

export default function ProfileScreen() {
  const { user, logout, isAdmin } = useAuth();
  const router = useRouter();

  async function handleLogout() {
    Alert.alert("Sair", "Deseja realmente sair do sistema?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Sair",
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/(auth)/login");
        },
      },
    ]);
  }

  return (
    <LinearGradient colors={["#0f172a", "#1e293b"]} className="flex-1">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 16, paddingTop: 56, paddingBottom: 100 }}
      >
        <View className="items-center mb-8">
          <View className="w-24 h-24 bg-accent rounded-full items-center justify-center mb-4">
            <Ionicons name="person" size={48} color="white" />
          </View>
          <Text className="text-text-primary text-2xl font-bold">
            {user?.name || "Usuário"}
          </Text>
          <Text className="text-text-secondary">@{user?.username}</Text>
          {isAdmin && (
            <View className="bg-accent/20 px-3 py-1 rounded-full mt-2">
              <Text className="text-accent text-sm font-semibold">Administrador</Text>
            </View>
          )}
        </View>

        <View className="bg-secondary/80 rounded-2xl border border-tertiary/30 overflow-hidden mb-4">
          <TouchableOpacity className="flex-row items-center p-4 border-b border-tertiary/30">
            <View className="w-10 h-10 bg-tertiary rounded-xl items-center justify-center">
              <Ionicons name="person-outline" size={20} color="#cbd5e1" />
            </View>
            <View className="flex-1 ml-4">
              <Text className="text-text-primary font-semibold">Editar Perfil</Text>
              <Text className="text-text-secondary text-sm">
                Altere suas informações
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#64748b" />
          </TouchableOpacity>

          <TouchableOpacity className="flex-row items-center p-4 border-b border-tertiary/30">
            <View className="w-10 h-10 bg-tertiary rounded-xl items-center justify-center">
              <Ionicons name="lock-closed-outline" size={20} color="#cbd5e1" />
            </View>
            <View className="flex-1 ml-4">
              <Text className="text-text-primary font-semibold">Alterar Senha</Text>
              <Text className="text-text-secondary text-sm">
                Atualize sua senha de acesso
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#64748b" />
          </TouchableOpacity>

          {isAdmin && (
            <TouchableOpacity className="flex-row items-center p-4">
              <View className="w-10 h-10 bg-accent/20 rounded-xl items-center justify-center">
                <Ionicons name="settings-outline" size={20} color="#3b82f6" />
              </View>
              <View className="flex-1 ml-4">
                <Text className="text-text-primary font-semibold">
                  Configurações Admin
                </Text>
                <Text className="text-text-secondary text-sm">
                  Gerenciar usuários e sistema
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#64748b" />
            </TouchableOpacity>
          )}
        </View>

        <View className="bg-secondary/80 rounded-2xl border border-tertiary/30 overflow-hidden mb-4">
          <TouchableOpacity className="flex-row items-center p-4 border-b border-tertiary/30">
            <View className="w-10 h-10 bg-tertiary rounded-xl items-center justify-center">
              <Ionicons name="help-circle-outline" size={20} color="#cbd5e1" />
            </View>
            <View className="flex-1 ml-4">
              <Text className="text-text-primary font-semibold">Ajuda</Text>
              <Text className="text-text-secondary text-sm">
                Central de suporte
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#64748b" />
          </TouchableOpacity>

          <TouchableOpacity className="flex-row items-center p-4">
            <View className="w-10 h-10 bg-tertiary rounded-xl items-center justify-center">
              <Ionicons name="information-circle-outline" size={20} color="#cbd5e1" />
            </View>
            <View className="flex-1 ml-4">
              <Text className="text-text-primary font-semibold">Sobre</Text>
              <Text className="text-text-secondary text-sm">Versão 1.0.0</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#64748b" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={handleLogout}
          className="bg-danger/20 rounded-2xl p-4 flex-row items-center justify-center border border-danger/30"
        >
          <Ionicons name="log-out" size={20} color="#ef4444" />
          <Text className="text-danger font-semibold ml-2">Sair do Sistema</Text>
        </TouchableOpacity>
      </ScrollView>
    </LinearGradient>
  );
}
