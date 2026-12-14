import React, { useEffect } from "react";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { createStackNavigator } from "@react-navigation/stack";
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { QueryClientProvider } from "@tanstack/react-query";
import { focusManager } from "@tanstack/react-query";
import { AppState, Platform } from "react-native";

import { queryClient } from "./config/queryClient";

import AuthNavigator from "./features/auth/components/AuthNavigator";
import ProtectedWrapper from "./features/auth/components/ProtectedWrapper";
import Login from "./features/auth/components/Login";
import Homepage from "./features/student/screens/Homepage";
import CourseDetails from "./features/student/screens/CourseDetails";
import DetailScreen from "./features/student/screens/DetailScreen";
import ModuleDetailScreen from "./features/student/screens/ModuleDetailScreen";
import StudentAssignmentDetailScreen from "./features/student/screens/StudentAssignmentDetailScreen";
import AssignmentSection from "./shared/components/AssignmentSection";
import TeacherDashboard from "./features/teacher/screens/Dashboard";
import StudentList from "./features/teacher/screens/StudentList";
import TeacherCourseDetail from "./features/teacher/screens/TeacherCourseDetail";
import PublishAssignment from "./features/teacher/screens/PublishAssignment";
import AssignmentList from "./features/teacher/screens/AssignmentList";
import AssignmentDetail from "./features/teacher/screens/AssignmentDetail";
import ProfileDrawer from "./features/profile/components/ProfileDrawer";
import ProfileScreen from "./features/profile/screens/ProfileScreen";
import CompleteStudentProfileScreen from "./features/profile/screens/CompleteStudentProfileScreen";
import StudentProfileCardScreen from "./features/profile/screens/StudentProfileCardScreen";

import { AppProvider, useAppContext } from "./context/AppContext";
import { TeacherProvider } from "./context/TeacherContext";
import { ThemeProvider, useTheme } from "./context/ThemeContext";
import { ToastProvider } from "./context/ToastContext";
import { Provider as PaperProvider } from "react-native-paper";
import { Image, TouchableOpacity, View } from "react-native";

import { ScreenGradientBackground } from "./shared/components/ScreenGradientBackground";
import { AppVersionGate } from "./shared/components/AppVersionGate";
import { AppErrorBoundary } from "./shared/components/AppErrorBoundary";
import { usePushNotifications } from "./features/notifications/usePushNotifications";
import { setDrawerNavigation } from "./features/notifications/notificationNavigation";

import Icon from "react-native-vector-icons/Foundation";
import StudentDetailsScreen from "./features/teacher/screens/StudentDetailsScreen";
import TicketListScreen from "./features/student/screens/TicketListScreen";
import LeaderboardScreen from "./features/student/screens/LeaderboardScreen";
import CreateTicketScreen from "./features/student/screens/CreateTicketScreen";
import TicketDetailScreen from "./features/student/screens/TicketDetailScreen";

type MainStackParamList = {
  Home: undefined;
  Login: undefined;
  Course: Record<string, unknown> | undefined;
  Homepage: undefined;
  Detail: Record<string, unknown> | undefined;
  ModuleDetail: Record<string, unknown> | undefined;
  TeacherDashboard: undefined;
  StudentList: Record<string, unknown> | undefined;
  TeacherCourseDetail: Record<string, unknown> | undefined;
  StudentDetailsScreen: Record<string, unknown> | undefined;
  PublishAssignment: Record<string, unknown> | undefined;
  AssignmentList: Record<string, unknown> | undefined;
  AssignmentDetail: Record<string, unknown> | undefined;
  StudentAssignmentDetail: Record<string, unknown> | undefined;
  StudentAssignments: Record<string, unknown> | undefined;
  Profile: undefined;
  CompleteProfile: undefined;
  ProfileCard: undefined;
  StudentTickets: undefined;
  Leaderboard: undefined;
  CreateTicket: undefined;
  TicketDetail: { ticketId: string };
};

const Drawer = createDrawerNavigator();
const Stack = createStackNavigator<MainStackParamList>();

interface StackScreensProps {
  navigation: any;
  route: any;
}

const StackScreens: React.FC<StackScreensProps> = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const { user, userId } = useAppContext();

  useEffect(() => {
    setDrawerNavigation(navigation);
    return () => setDrawerNavigation(null);
  }, [navigation]);

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          // dark blue
          backgroundColor: "#0c1224",
          borderBottomWidth: 1,
          borderBottomColor: colors.cardBorder,
        },
        headerTitleStyle: {
          fontWeight: "600",
          color: colors.text,
        },
        headerTintColor: colors.primary,
      }}
      initialRouteName="Home"
    >
      <Stack.Screen
        name="Home"
        component={AuthNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Login"
        component={Login}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="CompleteProfile"
        component={CompleteStudentProfileScreen}
        options={{ headerShown: false, gestureEnabled: false }}
      />
      <Stack.Screen
        name="ProfileCard"
        component={StudentProfileCardScreen}
        options={{ headerShown: false, gestureEnabled: false }}
      />
      <Stack.Screen
        name="Course"
        options={({ route, navigation }) => {
          const courseParams = route.params as
            | {
                student?: Record<string, unknown>;
                course?: Record<string, unknown>;
                studentClass?: Record<string, unknown>;
                batch?: Record<string, unknown>;
              }
            | undefined;
          const detailsParams = {
            selectedStudent: courseParams?.student ?? user,
            course: courseParams?.course,
            studentClass: courseParams?.studentClass ?? courseParams?.batch,
          };

          return {
            headerRight:
              user?.role === "teacher" || user?.role === "student"
                ? () => (
                    <TouchableOpacity
                      onPress={() =>
                        navigation.navigate(
                          "StudentDetailsScreen",
                          detailsParams,
                        )
                      }
                      accessibilityRole="button"
                      accessibilityLabel="Open student details"
                    >
                      <Icon
                        name="results-demographics"
                        size={32}
                        color={colors.primary}
                        style={{ width: 40, marginRight: 10, borderRadius: 20 }}
                      />
                    </TouchableOpacity>
                  )
                : undefined,
          };
        }}
      >
        {(props) => <CourseDetails {...(props as any)} />}
      </Stack.Screen>

      <Stack.Screen
        name="Homepage"
        options={{
          headerShown: true,
          headerTitle: "Johnson's Academy",
          headerLeftContainerStyle: { paddingLeft: 12 },
          headerLeft: () => (
            <Image
              source={require("../assets/images/square-logo.png")}
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                overflow: "hidden",
              }}
            />
          ),
          headerRight: () => (
            <TouchableOpacity onPress={() => navigation.openDrawer()}>
              <Icon
                name="list"
                size={32}
                color={colors.primary}
                style={{ width: 40, marginRight: 10 }}
              />
            </TouchableOpacity>
          ),
        }}
      >
        {(props) => (
          <ProtectedWrapper
            navigation={props.navigation}
            requiredRole="student"
          >
            <Homepage {...props} />
          </ProtectedWrapper>
        )}
      </Stack.Screen>
      <Stack.Screen
        name="Profile"
        options={{
          headerTitle: "Profile",
          headerRight: () => (
            <TouchableOpacity onPress={() => navigation.openDrawer()}>
              <Icon
                name="list"
                size={32}
                color={colors.primary}
                style={{ width: 40, marginRight: 10 }}
              />
            </TouchableOpacity>
          ),
        }}
      >
        {(props) => (
          <ProtectedWrapper navigation={props.navigation}>
            <ProfileScreen {...props} />
          </ProtectedWrapper>
        )}
      </Stack.Screen>
      <Stack.Screen name="Detail" component={DetailScreen} />
      <Stack.Screen name="ModuleDetail">
        {(props) => <ModuleDetailScreen {...(props as any)} />}
      </Stack.Screen>
      <Stack.Screen
        name="TeacherDashboard"
        options={{
          headerTitle: "Johnson's Academy",
          headerLeftContainerStyle: { paddingLeft: 12 },
          headerLeft: () => (
            <Image
              source={require("../assets/images/square-logo.png")}
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                overflow: "hidden",
              }}
            />
          ),
          headerRight: () => (
            <TouchableOpacity onPress={() => navigation.openDrawer()}>
              <Icon
                name="list"
                size={32}
                color={colors.primary}
                style={{ width: 40, marginRight: 10 }}
              />
            </TouchableOpacity>
          ),
        }}
      >
        {(props) => (
          <ProtectedWrapper
            navigation={props.navigation}
            requiredRole="teacher"
          >
            <TeacherDashboard {...props} />
          </ProtectedWrapper>
        )}
      </Stack.Screen>
      <Stack.Screen
        name="StudentList"
        options={{
          headerTitle: "Student List",
          headerRight: () => (
            <TouchableOpacity onPress={() => navigation.openDrawer()}>
              <Icon
                name="list"
                size={32}
                color={colors.primary}
                style={{ width: 40, marginRight: 10 }}
              />
            </TouchableOpacity>
          ),
        }}
      >
        {(props) => (
          <ProtectedWrapper
            navigation={props.navigation}
            requiredRole="teacher"
          >
            <StudentList {...props} />
          </ProtectedWrapper>
        )}
      </Stack.Screen>
      <Stack.Screen
        name="TeacherCourseDetail"
        options={{
          headerTitle: "Course Detail",
          headerRight: () => (
            <TouchableOpacity onPress={() => navigation.openDrawer()}>
              <Icon
                name="list"
                size={32}
                color={colors.primary}
                style={{ width: 40, marginRight: 10 }}
              />
            </TouchableOpacity>
          ),
        }}
      >
        {(props) => (
          <ProtectedWrapper
            navigation={props.navigation}
            requiredRole="teacher"
          >
            <TeacherCourseDetail {...props} />
          </ProtectedWrapper>
        )}
      </Stack.Screen>
      <Stack.Screen
        name="StudentDetailsScreen"
        options={{
          headerTitle: "Student Details",
          headerRight: () => (
            <TouchableOpacity onPress={() => navigation.openDrawer()}>
              <Icon
                name="list"
                size={32}
                color={colors.primary}
                style={{ width: 40, marginRight: 10 }}
              />
            </TouchableOpacity>
          ),
        }}
      >
        {(props) => (
          <ProtectedWrapper navigation={props.navigation}>
            <StudentDetailsScreen />
          </ProtectedWrapper>
        )}
      </Stack.Screen>
      <Stack.Screen
        name="PublishAssignment"
        options={{ headerTitle: "Publish Assignment" }}
      >
        {(props) => <PublishAssignment {...(props as any)} />}
      </Stack.Screen>
      <Stack.Screen
        name="AssignmentList"
        options={{ headerTitle: "Assignments" }}
      >
        {(props) => <AssignmentList {...(props as any)} />}
      </Stack.Screen>
      <Stack.Screen
        name="AssignmentDetail"
        options={{ headerShown: false }}
      >
        {(props) => <AssignmentDetail {...(props as any)} />}
      </Stack.Screen>
      <Stack.Screen
        name="StudentAssignmentDetail"
        options={{ headerShown: false }}
      >
        {(props) => <StudentAssignmentDetailScreen {...(props as any)} />}
      </Stack.Screen>
      <Stack.Screen
        name="Leaderboard"
        options={{
          headerTitle: "Leaderboard",
          headerRight: () => (
            <TouchableOpacity onPress={() => navigation.openDrawer()}>
              <Icon
                name="list"
                size={32}
                color={colors.primary}
                style={{ width: 40, marginRight: 10 }}
              />
            </TouchableOpacity>
          ),
        }}
      >
        {(props) => (
          <ProtectedWrapper
            navigation={props.navigation}
            requiredRole="student"
          >
            <LeaderboardScreen />
          </ProtectedWrapper>
        )}
      </Stack.Screen>
      <Stack.Screen
        name="StudentTickets"
        options={{ headerTitle: "Concerns" }}
      >
        {(props) => (
          <ProtectedWrapper
            navigation={props.navigation}
            requiredRole="student"
          >
            <TicketListScreen navigation={props.navigation} />
          </ProtectedWrapper>
        )}
      </Stack.Screen>
      <Stack.Screen
        name="CreateTicket"
        options={{ headerTitle: "Raise a concern" }}
      >
        {(props) => (
          <ProtectedWrapper
            navigation={props.navigation}
            requiredRole="student"
          >
            <CreateTicketScreen navigation={props.navigation} />
          </ProtectedWrapper>
        )}
      </Stack.Screen>
      <Stack.Screen
        name="TicketDetail"
        options={{ headerTitle: "Concern" }}
      >
        {(props) => (
          <ProtectedWrapper
            navigation={props.navigation}
            requiredRole="student"
          >
            <TicketDetailScreen
              navigation={props.navigation}
              route={props.route}
            />
          </ProtectedWrapper>
        )}
      </Stack.Screen>
      <Stack.Screen
        name="StudentAssignments"
        options={{ headerTitle: "Assignments" }}
      >
        {(props) => (
          <ProtectedWrapper
            navigation={props.navigation}
            requiredRole="student"
          >
            <View style={{ flex: 1 }}>
              <ScreenGradientBackground isDark={isDark} />
              <AssignmentSection
                navigation={props.navigation}
                studentId={userId ?? undefined}
              />
            </View>
          </ProtectedWrapper>
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
};

const NavigationLayer: React.FC = () => {
  const { isDark } = useTheme();
  usePushNotifications();
  return (
    <View style={{ flex: 1 }}>
      <ScreenGradientBackground isDark={isDark} />
      <Drawer.Navigator
        screenOptions={{ drawerPosition: "right" }}
        drawerContent={(props) => <ProfileDrawer {...props} />}
      >
        <Drawer.Screen
          name="Main"
          component={StackScreens}
          options={{ headerShown: false }}
        />
      </Drawer.Navigator>
    </View>
  );
};

const App = () => {
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (status) => {
      if (Platform.OS !== "web") {
        focusManager.setFocused(status === "active");
      }
    });
    return () => subscription.remove();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <StatusBar style="auto" />
        <PaperProvider>
          <ThemeProvider>
            <ToastProvider>
              <AppProvider>
                <TeacherProvider>
                  {/* NavigationContainer provided by Expo Router - do not nest */}
                  <AppVersionGate>
                    <AppErrorBoundary>
                      <NavigationLayer />
                    </AppErrorBoundary>
                  </AppVersionGate>
                </TeacherProvider>
              </AppProvider>
            </ToastProvider>
          </ThemeProvider>
        </PaperProvider>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
};

export default App;
