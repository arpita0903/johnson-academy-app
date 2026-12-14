import React, { useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import { useTheme } from "../../../context/ThemeContext";
import { useAuthGuard } from "../hooks/useAuthGuard";
import Login from "./Login";

interface ProtectedWrapperProps {
  children: React.ReactNode;
  navigation: any;
  requiredRole?: "student" | "teacher" | "admin";
  fallbackScreen?: string;
}

const ProtectedWrapper: React.FC<ProtectedWrapperProps> = ({
  children,
  navigation,
  requiredRole,
}) => {
  const { colors } = useTheme();
  const { isLoading, isAuthenticated, userRole, needsStudentProfile, needsProfileCard } =
    useAuthGuard();

  const wrongRole = Boolean(requiredRole && userRole !== requiredRole);
  const redirectTo: string | null = isLoading || !isAuthenticated
    ? null
    : needsStudentProfile
      ? "CompleteProfile"
      : needsProfileCard
        ? "ProfileCard"
        : wrongRole
          ? userRole === "teacher"
            ? "TeacherDashboard"
            : "Homepage"
          : null;

  // Navigation actions must run in an effect, never during render.
  useEffect(() => {
    if (redirectTo) {
      navigation.replace(redirectTo);
    }
  }, [redirectTo, navigation]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!isAuthenticated) {
    return <Login navigation={navigation} />;
  }

  if (redirectTo) {
    return null;
  }

  return <>{children}</>;
};

export default ProtectedWrapper;
