import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Image,
  useWindowDimensions,
} from "react-native";
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useTheme } from "../../../context/ThemeContext";
import { ThemeColors } from "../../../theme/colors";
import { useTeacherContext } from "../../../context/TeacherContext";
import { ScreenGradientBackground } from "../../../shared/components/ScreenGradientBackground";
import AttendanceCalendar from "../../../shared/components/AttendanceCalendar";
import type {
  CourseRef,
  StudentInClassEntry,
  StudentRef,
} from "../../../types/classes";

type AttendanceStudent = {
  id: string;
  name: string;
};

type GroupedStudent = {
  userId: string;
  user: StudentRef;
  enrollments: StudentInClassEntry[];
};

type SheetMode = "attendance" | "course" | null;

/** Where a student row sends the teacher once a course has been resolved. */
type StudentDestination = "course" | "profile";

const getStudentId = (item: { user?: { id?: string; _id?: string } }) =>
  item.user?.id ?? item.user?._id ?? "";

const getCourseSubtitle = (group: GroupedStudent) => {
  if (group.enrollments.length === 1) {
    return group.enrollments[0].course?.name ?? "";
  }
  const count = group.enrollments.length;
  return `${count} ${count === 1 ? "course" : "courses"}`;
};

const StudentList = ({
  route,
  navigation,
}: {
  route: any;
  navigation: any;
}) => {
  const { batch } = route.params;
  const { colors, isDark } = useTheme();
  const { height: windowHeight } = useWindowDimensions();
  const bottomSheetRef = useRef<BottomSheet>(null);
  const [sheetMode, setSheetMode] = useState<SheetMode>(null);
  const [attendanceStudent, setAttendanceStudent] =
    useState<AttendanceStudent | null>(null);
  const [coursePickerGroup, setCoursePickerGroup] =
    useState<GroupedStudent | null>(null);
  const [pickerDestination, setPickerDestination] =
    useState<StudentDestination>("course");

  const students = batch?.students ?? [];

  const groupedStudents = useMemo(() => {
    const map = new Map<string, GroupedStudent>();

    for (const entry of students) {
      const userId = getStudentId(entry);
      if (!userId) continue;

      const existing = map.get(userId);
      if (existing) {
        const courseId = entry.course?.id;
        const alreadyHasCourse =
          courseId &&
          existing.enrollments.some((e) => e.course?.id === courseId);
        if (!alreadyHasCourse) {
          existing.enrollments.push(entry);
        }
      } else {
        map.set(userId, {
          userId,
          user: entry.user,
          enrollments: [entry],
        });
      }
    }

    return Array.from(map.values());
  }, [students]);

  const { selectStudent } = useTeacherContext();

  const navigateToDestination = (
    destination: StudentDestination,
    student: StudentRef,
    course: CourseRef,
  ) => {
    selectStudent(student);
    if (destination === "profile") {
      navigation.navigate("StudentDetailsScreen", {
        selectedStudent: student,
        course,
        studentClass: batch,
      });
      return;
    }
    navigation.navigate("Course", { student, batch, course });
  };

  const handleGroupedStudentPress = (
    group: GroupedStudent,
    destination: StudentDestination = "course",
  ) => {
    if (group.enrollments.length === 1) {
      navigateToDestination(
        destination,
        group.user,
        group.enrollments[0].course,
      );
      return;
    }

    setPickerDestination(destination);
    setCoursePickerGroup(group);
    setSheetMode("course");
  };

  const handleCourseSelect = (course: CourseRef) => {
    if (!coursePickerGroup) return;

    bottomSheetRef.current?.close();
    navigateToDestination(pickerDestination, coursePickerGroup.user, course);
  };

  const openAttendanceSheet = (group: GroupedStudent) => {
    const studentId = group.userId;
    if (!studentId) return;

    setCoursePickerGroup(null);
    setAttendanceStudent({
      id: studentId,
      name: group.user?.name ?? "Student",
    });
    setSheetMode("attendance");
  };

  const closeSheet = () => {
    setSheetMode(null);
    setAttendanceStudent(null);
    setCoursePickerGroup(null);
  };

  useEffect(() => {
    if (!sheetMode) return;
    bottomSheetRef.current?.expand();
  }, [sheetMode]);

  const handleAttendanceMarked = () => {
    bottomSheetRef.current?.close();
  };

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.45}
        pressBehavior="close"
      />
    ),
    [],
  );

  const classId = batch?.id ?? batch?._id ?? "";
  const s = createStyles(colors, isDark);

  const renderHeader = () => (
    <View style={s.heroOuter}>
      <LinearGradient
        colors={
          !isDark
            ? ["rgba(94, 234, 212, 0.14)", "rgba(167, 139, 250, 0.16)"]
            : ["rgba(45, 212, 191, 0.14)", "rgba(167, 139, 250, 0.12)"]
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={s.heroGradientFill}
      >
        <View style={s.heroInner}>
          <View style={s.heroTopRow}>
            <View style={s.heroIconWell}>
              <Icon
                name="groups"
                size={28}
                color={
                  isDark
                    ? "rgba(167, 139, 250, 0.95)"
                    : "rgba(109, 40, 217, 0.85)"
                }
              />
            </View>
            <View style={s.heroTextBlock}>
              <Text style={s.heroTitle} numberOfLines={2}>
                {batch?.name ?? "Class"}
              </Text>
              <View style={s.heroSubRow}>
                <Icon
                  name="person-outline"
                  size={16}
                  color={
                    isDark
                      ? "rgba(148, 163, 184, 0.95)"
                      : "rgba(71, 85, 105, 0.9)"
                  }
                  style={s.heroSubIcon}
                />
                <Text style={s.heroSubtitle}>
                  {groupedStudents.length}{" "}
                  {groupedStudents.length === 1 ? "student" : "students"}{" "}
                  enrolled
                </Text>
              </View>
            </View>
          </View>
        </View>
      </LinearGradient>
    </View>
  );

  const renderEmpty = () => (
    <View style={s.emptyState}>
      <Icon
        name="sentiment-neutral"
        size={44}
        color={
          isDark ? "rgba(148, 163, 184, 0.65)" : "rgba(100, 116, 139, 0.55)"
        }
        style={s.emptyIcon}
      />
      <Text style={s.emptyStateText}>No students in this class yet</Text>
    </View>
  );

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView style={s.safeArea} edges={["top"]}>
        <ScreenGradientBackground isDark={isDark} />
        <FlatList
          data={groupedStudents}
          keyExtractor={(item) => item.userId}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmpty}
          contentContainerStyle={
            groupedStudents.length === 0 ? s.listContentEmpty : s.listContent
          }
          showsVerticalScrollIndicator={false}
          renderItem={({ item: group }) => (
            <View style={s.studentCardTouchable}>
              <View style={s.studentGlassCard}>
                <View style={s.studentRow}>
                  <View style={s.studentMain}>
                    <TouchableOpacity
                      activeOpacity={0.82}
                      onPress={() => handleGroupedStudentPress(group, "profile")}
                      accessibilityRole="button"
                      accessibilityLabel={`Open profile of ${group.user?.name ?? "student"}`}
                      style={s.avatarWell}
                    >
                      <Image
                        source={
                          group.user?.profilePicture
                            ? { uri: group.user.profilePicture }
                            : require("../../../../assets/images/profileDefault.png")
                        }
                        style={s.studentAvatar}
                        accessibilityLabel={`Photo of ${group.user?.name ?? "student"}`}
                      />
                    </TouchableOpacity>
                    <View style={s.studentTextBlock}>
                      <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() =>
                          handleGroupedStudentPress(group, "profile")
                        }
                        accessibilityRole="link"
                        accessibilityLabel={`Open profile of ${group.user?.name ?? "student"}`}
                        accessibilityHint="Opens the student's profile and progress"
                        hitSlop={{ top: 6, bottom: 6, left: 0, right: 8 }}
                        style={s.studentNameTouchable}
                      >
                        <Text style={s.studentName} numberOfLines={1}>
                          {group.user?.name ?? "Student"}
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        activeOpacity={0.82}
                        onPress={() => handleGroupedStudentPress(group)}
                        accessibilityRole="button"
                        accessibilityLabel={`Open course for ${group.user?.name ?? "student"}`}
                      >
                        <Text style={s.studentEmail} numberOfLines={2}>
                          {getCourseSubtitle(group)}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={s.trail}>
                    <TouchableOpacity
                      onPress={() => openAttendanceSheet(group)}
                      accessibilityRole="button"
                      accessibilityLabel={`Attendance for ${group.user?.name ?? "student"}`}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      style={s.attendanceButton}
                    >
                      <Icon
                        name="calendar-month"
                        size={24}
                        color={colors.primary}
                      />
                    </TouchableOpacity>
                    <TouchableOpacity
                      activeOpacity={0.82}
                      onPress={() => handleGroupedStudentPress(group)}
                      accessibilityRole="button"
                      hitSlop={{ top: 8, bottom: 8, left: 4, right: 8 }}
                    >
                      <Icon
                        name="chevron-right"
                        size={26}
                        color={
                          isDark
                            ? "rgba(148, 163, 184, 0.75)"
                            : "rgba(100, 116, 139, 0.85)"
                        }
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>
          )}
        />

        <BottomSheet
          ref={bottomSheetRef}
          index={-1}
          enableDynamicSizing
          maxDynamicContentSize={windowHeight * 0.92}
          enablePanDownToClose
          enableContentPanningGesture={sheetMode !== "attendance"}
          onClose={closeSheet}
          backdropComponent={renderBackdrop}
          backgroundStyle={s.sheetBackground}
          handleIndicatorStyle={s.sheetHandle}
        >
          <BottomSheetScrollView
            contentContainerStyle={s.sheetContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {sheetMode === "attendance" && attendanceStudent && classId ? (
              <>
                <View style={s.sheetHeader}>
                  <View style={s.sheetHeaderText}>
                    <Text style={s.sheetKicker}>Attendance</Text>
                    <Text style={s.sheetTitle} numberOfLines={1}>
                      {attendanceStudent.name}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => bottomSheetRef.current?.close()}
                    accessibilityRole="button"
                    accessibilityLabel="Close attendance"
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    style={s.sheetCloseButton}
                  >
                    <Icon
                      name="close"
                      size={20}
                      color={
                        isDark
                          ? "rgba(148, 163, 184, 0.95)"
                          : "rgba(71, 85, 105, 0.9)"
                      }
                    />
                  </TouchableOpacity>
                </View>
                <AttendanceCalendar
                  studentId={attendanceStudent.id}
                  classId={classId}
                  onMarked={handleAttendanceMarked}
                />
              </>
            ) : null}

            {sheetMode === "course" && coursePickerGroup ? (
              <>
                {coursePickerGroup.enrollments.map((enrollment) => {
                  const course = enrollment.course;
                  const courseKey =
                    course?.id ?? enrollment._id ?? course?.name ?? "course";

                  return (
                    <TouchableOpacity
                      key={courseKey}
                      activeOpacity={0.82}
                      onPress={() => handleCourseSelect(course)}
                      accessibilityRole="button"
                      style={s.coursePickerRow}
                    >
                      <View style={s.coursePickerIconWell}>
                        <Icon
                          name="menu-book"
                          size={22}
                          color={
                            isDark
                              ? "rgba(167, 139, 250, 0.95)"
                              : "rgba(109, 40, 217, 0.85)"
                          }
                        />
                      </View>
                      <View style={s.coursePickerTextBlock}>
                        <Text style={s.coursePickerName} numberOfLines={2}>
                          {course?.name ?? "Course"}
                        </Text>
                        {course?.instrument ? (
                          <Text style={s.coursePickerMeta} numberOfLines={1}>
                            {course.instrument}
                          </Text>
                        ) : null}
                      </View>
                      <Icon
                        name="chevron-right"
                        size={24}
                        color={
                          isDark
                            ? "rgba(148, 163, 184, 0.75)"
                            : "rgba(100, 116, 139, 0.85)"
                        }
                      />
                    </TouchableOpacity>
                  );
                })}
              </>
            ) : null}
          </BottomSheetScrollView>
        </BottomSheet>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
};

const createStyles = (colors: ThemeColors, isDark: boolean) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: isDark ? "#040814" : colors.background,
      paddingTop: 8,
    },
    listContent: {
      paddingHorizontal: 16,
      paddingTop: 4,
      paddingBottom: 28,
    },
    listContentEmpty: {
      flexGrow: 1,
      paddingHorizontal: 16,
      paddingTop: 4,
      paddingBottom: 28,
    },
    heroOuter: {
      borderRadius: 20,
      overflow: "hidden",
      marginBottom: 18,
      borderWidth: 1,
      borderColor: isDark
        ? "rgba(167, 139, 250, 0.18)"
        : "rgba(167, 139, 250, 0.22)",
      backgroundColor: isDark
        ? "rgba(13, 17, 34, 0.85)"
        : "rgba(255, 255, 255, 0.88)",
    },
    heroGradientFill: {
      borderRadius: 19,
    },
    heroInner: {
      paddingHorizontal: 16,
      paddingVertical: 18,
    },
    heroTopRow: {
      flexDirection: "row",
      alignItems: "center",
    },
    heroIconWell: {
      width: 56,
      height: 56,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 14,
      borderWidth: 1.5,
      borderColor: isDark
        ? "rgba(167, 139, 250, 0.4)"
        : "rgba(45, 212, 191, 0.4)",
      backgroundColor: isDark
        ? "rgba(167, 139, 250, 0.08)"
        : "rgba(45, 212, 191, 0.08)",
    },
    heroTextBlock: {
      flex: 1,
      minWidth: 0,
    },
    heroTitle: {
      fontSize: 22,
      fontWeight: "800",
      letterSpacing: -0.35,
      color: isDark ? "#F8FAFC" : "#0f172a",
    },
    heroSubRow: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 8,
    },
    heroSubIcon: {
      marginRight: 6,
    },
    heroSubtitle: {
      fontSize: 13,
      fontWeight: "600",
      color: isDark ? "#CBD5E1" : "#64748B",
      flex: 1,
    },
    studentCardTouchable: {
      marginBottom: 14,
    },
    studentGlassCard: {
      overflow: "hidden",
      backgroundColor: isDark
        ? "rgba(13, 17, 34, 0.92)"
        : "rgba(255, 255, 255, 0.94)",
      borderRadius: 20,
      paddingVertical: 14,
      paddingHorizontal: 12,
      borderWidth: 1,
      borderColor: isDark
        ? "rgba(255, 255, 255, 0.28)"
        : "rgba(255, 255, 255, 1)",
    },
    studentRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    studentMain: {
      flexDirection: "row",
      alignItems: "center",
      flex: 1,
      minWidth: 0,
      marginRight: 8,
    },
    avatarWell: {
      width: 52,
      height: 52,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 14,
      borderWidth: 1.5,
      borderColor: isDark
        ? "rgba(167, 139, 250, 0.4)"
        : "rgba(45, 212, 191, 0.4)",
      backgroundColor: isDark
        ? "rgba(148, 163, 184, 0.06)"
        : "rgba(148, 163, 184, 0.08)",
    },
    studentAvatar: {
      width: 44,
      height: 44,
      borderRadius: 12,
    },
    studentTextBlock: {
      flex: 1,
      justifyContent: "center",
      minWidth: 0,
    },
    studentNameTouchable: {
      alignSelf: "flex-start",
      maxWidth: "100%",
    },
    studentName: {
      fontWeight: "800",
      fontSize: 17,
      letterSpacing: -0.35,
      lineHeight: 22,
      color: colors.primary,
      textDecorationLine: "underline",
    },
    studentEmail: {
      marginTop: 6,
      fontSize: 12,
      fontWeight: "600",
      letterSpacing: 0.3,
      color: isDark ? "#CBD5E1" : "#64748B",
    },
    trail: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },
    attendanceButton: {
      padding: 6,
      borderRadius: 12,
      backgroundColor: isDark
        ? "rgba(255, 107, 53, 0.12)"
        : "rgba(255, 122, 46, 0.1)",
    },
    sheetBackground: {
      backgroundColor: isDark
        ? "rgba(13, 17, 34, 0.98)"
        : "rgba(255, 255, 255, 0.99)",
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
    },
    sheetHandle: {
      backgroundColor: isDark
        ? "rgba(148, 163, 184, 0.45)"
        : "rgba(148, 163, 184, 0.55)",
    },
    sheetContent: {
      paddingHorizontal: 8,
      paddingBottom: 32,
    },
    sheetHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 12,
      marginBottom: 12,
    },
    sheetHeaderText: {
      flex: 1,
      minWidth: 0,
      marginRight: 12,
    },
    sheetKicker: {
      fontSize: 12,
      fontWeight: "700",
      letterSpacing: 0.4,
      textTransform: "uppercase",
      color: isDark ? "#94A3B8" : "#64748B",
      marginBottom: 4,
    },
    sheetTitle: {
      fontSize: 20,
      fontWeight: "800",
      letterSpacing: -0.3,
      color: isDark ? "#F8FAFC" : "#0f172a",
    },
    sheetCloseButton: {
      width: 36,
      height: 36,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: isDark
        ? "rgba(148, 163, 184, 0.12)"
        : "rgba(148, 163, 184, 0.14)",
    },
    coursePickerRow: {
      flexDirection: "row",
      alignItems: "center",
      marginHorizontal: 8,
      marginBottom: 10,
      paddingVertical: 14,
      paddingHorizontal: 12,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: isDark
        ? "rgba(255, 255, 255, 0.2)"
        : "rgba(148, 163, 184, 0.35)",
      backgroundColor: isDark
        ? "rgba(255, 255, 255, 0.04)"
        : "rgba(248, 250, 252, 0.95)",
    },
    coursePickerIconWell: {
      width: 44,
      height: 44,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 12,
      borderWidth: 1,
      borderColor: isDark
        ? "rgba(167, 139, 250, 0.35)"
        : "rgba(45, 212, 191, 0.4)",
      backgroundColor: isDark
        ? "rgba(167, 139, 250, 0.08)"
        : "rgba(45, 212, 191, 0.08)",
    },
    coursePickerTextBlock: {
      flex: 1,
      minWidth: 0,
      marginRight: 8,
    },
    coursePickerName: {
      fontSize: 16,
      fontWeight: "700",
      letterSpacing: -0.2,
      color: isDark ? "#F8FAFC" : "#0f172a",
    },
    coursePickerMeta: {
      marginTop: 4,
      fontSize: 12,
      fontWeight: "600",
      color: isDark ? "#CBD5E1" : "#64748B",
    },
    emptyState: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingVertical: 48,
      paddingHorizontal: 24,
      minHeight: 280,
    },
    emptyIcon: {
      marginBottom: 14,
    },
    emptyStateText: {
      fontSize: 17,
      color: colors.textMuted,
      textAlign: "center",
      fontWeight: "500",
      maxWidth: 280,
    },
  });

export default StudentList;
