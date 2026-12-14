// api.js
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import config from "../config/environment";
import { notifySessionEnded } from "./sessionEvents";

const SESSION_ENDED_FALLBACK = "Your session has ended. Please log in again.";

const api = axios.create({
  baseURL: config.API_BASE_URL,
  timeout: config.API_TIMEOUT,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add a request interceptor to include the token
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (token) {
        config.headers["Authorization"] = `Bearer ${JSON.parse(token)}`;
      }
    } catch (error) {
      // Silent error handling for production
      if (__DEV__) {
        console.error("Error fetching token for request:", error);
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// A 401 on an authenticated call means the server no longer accepts this session
// (for example the account was deactivated). Clear it so the user is sent to login.
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const url = error.config?.url ?? "";
    if (error.response?.status === 401 && !url.includes("/auth/login")) {
      try {
        const token = await AsyncStorage.getItem("token");
        if (token) {
          await AsyncStorage.multiRemove(["token", "refreshToken", "user"]);
          notifySessionEnded(error.response?.data?.message || SESSION_ENDED_FALLBACK);
        }
      } catch (storageError) {
        if (__DEV__) {
          console.error("Error clearing ended session:", storageError);
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
