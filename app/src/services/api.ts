import axios from "axios";
import Constants from "expo-constants";
import { Platform } from "react-native";

const getBaseUrl = () => {
  const envApiUrl = process.env.EXPO_PUBLIC_API_URL;
  if (envApiUrl) {
    return envApiUrl;
  }

  if (Platform.OS === "web") {
    if (typeof window !== "undefined" && window.location.hostname.includes("replit")) {
      const hostname = window.location.hostname;
      const backendDomain = hostname.replace("-00-", "-3001-");
      return `https://${backendDomain}/api`;
    }
    return "http://localhost:3001/api";
  }
  
  const debuggerHost = Constants.expoConfig?.hostUri;
  if (debuggerHost) {
    const host = debuggerHost.split(":")[0];
    return `http://${host}:3001/api`;
  }
  
  return "http://localhost:3001/api";
};

export const api = axios.create({
  baseURL: getBaseUrl(),
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
  // ✅ REMOVIDO: withCredentials causa problemas de CORS
  // withCredentials: true,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.log("Unauthorized - redirecting to login");
    }
    return Promise.reject(error);
  }
);