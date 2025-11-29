import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useAuth } from "../../contexts/AuthContext";

export default function LoginScreen() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  async function handleLogin() {
    if (!username.trim() || !password.trim()) {
      setError("Preencha todos os campos");
      return;
    }

    setIsLoading(true);
    setError("");

    const result = await login(username, password);

    if (result.success) {
      router.replace("/(tabs)");
    } else {
      setError(result.message || "Erro ao fazer login");
    }

    setIsLoading(false);
  }

  return (
    <LinearGradient
      colors={["#0f172a", "#1e293b"]}
      className="flex-1"
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="flex-1 items-center justify-center px-6 py-12">
            <View className="w-full max-w-sm">
              <View className="bg-secondary/80 rounded-3xl p-8 border border-tertiary/30">
                <View className="items-center mb-8">
                  <View className="w-20 h-20 bg-accent rounded-2xl items-center justify-center mb-4">
                    <Ionicons name="construct" size={32} color="white" />
                  </View>
                  <Text className="text-3xl font-bold text-text-primary mb-2">
                    Bem-vindo
                  </Text>
                  <Text className="text-text-secondary text-center">
                    Faça login para acessar o sistema
                  </Text>
                </View>

                {error ? (
                  <View className="mb-4 p-4 bg-danger/20 rounded-xl border border-danger/30">
                    <View className="flex-row items-center">
                      <Ionicons
                        name="alert-circle"
                        size={20}
                        color="#ef4444"
                      />
                      <Text className="text-danger ml-2 flex-1">{error}</Text>
                    </View>
                  </View>
                ) : null}

                <View>
                  <View className="mb-4">
                    <Text className="text-text-secondary text-sm font-medium mb-2">
                      <Ionicons name="person" size={14} color="#cbd5e1" />{" "}
                      Usuário
                    </Text>
                    <TextInput
                      className="bg-tertiary border border-tertiary rounded-xl px-4 py-3 text-text-primary"
                      placeholder="Digite seu usuário"
                      placeholderTextColor="#64748b"
                      value={username}
                      onChangeText={(text) => {
                        setUsername(text);
                        setError("");
                      }}
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  </View>

                  <View className="mb-6">
                    <Text className="text-text-secondary text-sm font-medium mb-2">
                      <Ionicons name="lock-closed" size={14} color="#cbd5e1" />{" "}
                      Senha
                    </Text>
                    <TextInput
                      className="bg-tertiary border border-tertiary rounded-xl px-4 py-3 text-text-primary"
                      placeholder="Digite sua senha"
                      placeholderTextColor="#64748b"
                      value={password}
                      onChangeText={(text) => {
                        setPassword(text);
                        setError("");
                      }}
                      secureTextEntry
                    />
                  </View>

                  <TouchableOpacity
                    onPress={handleLogin}
                    disabled={isLoading}
                    activeOpacity={0.8}
                  >
                    <LinearGradient
                      colors={["#3b82f6", "#2563eb"]}
                      className="rounded-xl py-4 items-center shadow-lg"
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                    >
                      {isLoading ? (
                        <ActivityIndicator color="white" />
                      ) : (
                        <View className="flex-row items-center">
                          <Ionicons name="log-in" size={20} color="white" />
                          <Text className="text-white font-semibold text-lg ml-2">
                            Entrar
                          </Text>
                        </View>
                      )}
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}