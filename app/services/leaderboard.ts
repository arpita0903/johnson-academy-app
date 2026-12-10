import { AxiosError } from "axios";
import api from "./axiosInstance";
import { LeaderboardParams, StudentLeaderboard } from "../types/leaderboard";

export const getLeaderboardErrorMessage = (
  error: unknown,
  fallback: string,
): string => {
  if (error instanceof AxiosError) {
    const message = error.response?.data?.message;
    if (typeof message === "string" && message.trim().length > 0) {
      return message;
    }
  }
  return fallback;
};

export const getStudentLeaderboard = async (
  params: LeaderboardParams,
): Promise<StudentLeaderboard> => {
  const response = await api.get<StudentLeaderboard>(
    "/mrt/reporting/student-leaderboard",
    { params },
  );
  return response.data;
};
