import api from "./axiosInstance";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { unregisterCurrentPushToken } from "./push";

export interface UserProfile {
  id: string;
  name: string;
  phoneNumber: string;
  profilePicture: string;
  isCompleteProfile: boolean;
}

export interface User {
  name: string;
  email: string;
  role: string;
  isEmailVerified: boolean;
  subjects: string[];
  isActive: boolean;
  classes: string[];
  courses: string[];
  progress: string[];
  id: string;
  isCompleteProfile?: boolean;
  phoneNumber?: string;
  profilePicture?: string;
  dateOfBirth?: string;
  gender?: string;
  occupation?: string;
  address?: string;
  referralSource?: string;
  referralSourceOther?: string;
  whatsappNumber?: string;
  emergencyContact?: {
    name?: string;
    relationship?: string;
    phone?: string;
    email?: string;
  };
  motherName?: string;
  fatherName?: string;
  guardians?: { name?: string; relation?: string }[];
  isProfileCardComplete?: boolean;
}

export interface CompleteStudentProfilePayload {
  dateOfBirth: string;
  gender: string;
  occupation: string;
  referralSource: string;
  referralSourceOther?: string;
  address: string;
  whatsappNumber: string;
  emergencyContact: { phone: string };
}

export const loginUser = async (email: string, password: string) => {
  try {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    return response.data;
  } catch (error: any) {
    throw error.response?.data || { message: "Something went wrong" };
  }
};

/**
 * Fetches the stored user from AsyncStorage
 * @returns {Promise<User|null>} The user object or null if not found
 */
export const fetchUser = async (): Promise<User | null> => {
  try {
    const storedUser = await AsyncStorage.getItem("user");
    if (storedUser) {
      return JSON.parse(storedUser) as User;
    }
    return null;
  } catch (error) {
    console.error("Error fetching user from storage:", error);
    return null;
  }
};

// update user profile
export const updateUserProfile = async (user: UserProfile) => {
  const { id, ...rest } = user;
  try {
    const response = await api.patch(`/users/${id}`, rest);
    return response.data;
  } catch (error: any) {
    throw error.response?.data || { message: "Something went wrong" };
  }
};

export const fetchOwnProfile = async (userId: string): Promise<User> => {
  try {
    const response = await api.get(`/users/${userId}`);
    return response.data as User;
  } catch (error: any) {
    throw error.response?.data || { message: "Could not load your profile" };
  }
};

export const completeStudentProfile = async (
  userId: string,
  payload: CompleteStudentProfilePayload,
): Promise<User> => {
  try {
    const response = await api.patch(`/users/${userId}`, payload);
    return response.data as User;
  } catch (error: any) {
    throw error.response?.data || { message: "Could not save your profile" };
  }
};

export interface CompleteProfileCardPayload {
  motherName?: string;
  fatherName?: string;
  guardians?: { name: string; relation: string }[];
}

export const completeProfileCard = async (
  userId: string,
  payload: CompleteProfileCardPayload,
): Promise<User> => {
  try {
    const response = await api.post(`/users/${userId}/profile-card`, payload);
    return response.data as User;
  } catch (error: any) {
    throw error.response?.data || { message: "Could not save your profile card" };
  }
};

/**
 * Gets only the user ID from AsyncStorage
 * @returns {Promise<string|null>} The user ID or null if not found
 */
export const getUserId = async (): Promise<string | null> => {
  try {
    const storedUser = await AsyncStorage.getItem("user");
    if (storedUser) {
      const user = JSON.parse(storedUser) as User;
      return user.id;
    }
    return null;
  } catch (error) {
    console.error("Error fetching user ID from storage:", error);
    return null;
  }
};

/**
 * Checks if user has a valid access token
 * @returns {Promise<boolean>} True if token exists, false otherwise
 */
export const hasValidToken = async (): Promise<boolean> => {
  try {
    const token = await AsyncStorage.getItem("token");
    return !!token;
  } catch (error) {
    console.error("Error checking token:", error);
    return false;
  }
};

/**
 * Gets the stored access token
 * @returns {Promise<string|null>} The access token or null if not found
 */
export const getToken = async (): Promise<string | null> => {
  try {
    const token = await AsyncStorage.getItem("token");
    if (token) {
      return JSON.parse(token);
    }
    return null;
  } catch (error) {
    console.error("Error getting token:", error);
    return null;
  }
};

/**
 * Checks if user is authenticated (has both token and user data)
 * @returns {Promise<boolean>} True if authenticated, false otherwise
 */
export const isAuthenticated = async (): Promise<boolean> => {
  try {
    const [token, user] = await Promise.all([
      AsyncStorage.getItem("token"),
      AsyncStorage.getItem("user"),
    ]);

    return !!(token && user);
  } catch (error) {
    console.error("Error checking authentication:", error);
    return false;
  }
};

/**
 * Logs out the user by clearing all authentication data
 */
export const logout = async (): Promise<void> => {
  try {
    await unregisterCurrentPushToken();
  } catch (error) {
    console.error("Error unregistering push token:", error);
  }

  try {
    await Promise.all([
      AsyncStorage.removeItem("token"),
      AsyncStorage.removeItem("refreshToken"),
      AsyncStorage.removeItem("user"),
    ]);
  } catch (error) {
    console.error("Error during logout:", error);
  }
};
