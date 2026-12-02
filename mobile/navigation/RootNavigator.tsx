import React, { useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../constants/theme";
import { useAuth } from "../contexts/AuthContext";
import { useMobileData } from "../hooks/useMobileData";

// Auth & Public
import { SplashScreen } from "../screens/auth/SplashScreen";
import { WelcomeScreen } from "../screens/auth/WelcomeScreen";
import { OrgSelectScreen } from "../screens/auth/OrgSelectScreen";
import { RoleSelectScreen } from "../screens/auth/RoleSelectScreen";
import { LoginScreen } from "../screens/auth/LoginScreen";
import { ForgotPasswordScreen } from "../screens/auth/ForgotPasswordScreen";
import { PublicAwarenessScreen } from "../screens/public/PublicAwarenessScreen";

// Shared
import { ProfileScreen } from "../screens/shared/ProfileScreen";
import { NotificationsScreen } from "../screens/shared/NotificationsScreen";

// District Officer
import { DistrictDashboardScreen } from "../screens/district/DistrictDashboardScreen";
import { DistrictInstitutionsScreen } from "../screens/district/DistrictInstitutionsScreen";
import { DistrictReportsScreen } from "../screens/district/DistrictReportsScreen";
import { DistrictInspectionsScreen } from "../screens/district/DistrictInspectionsScreen";

// Field Officer
import { FieldDashboardScreen } from "../screens/field/FieldDashboardScreen";
import { FieldTasksScreen } from "../screens/field/FieldTasksScreen";
import { FieldVisitFlowScreen } from "../screens/field/FieldVisitFlowScreen";
import { FieldHistoryScreen } from "../screens/field/FieldHistoryScreen";

// Inspection Officer
import { InspectionDashboardScreen } from "../screens/inspection/InspectionDashboardScreen";
import { InspectionTasksScreen } from "../screens/inspection/InspectionTasksScreen";
import { InspectionFlowScreen } from "../screens/inspection/InspectionFlowScreen";
import { InspectionHistoryScreen } from "../screens/inspection/InspectionHistoryScreen";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function DistrictTabs() {
  const { data, refreshing, onRefresh, reload } = useMobileData();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textLight,
        tabBarStyle: { borderTopColor: COLORS.border, backgroundColor: COLORS.white },
        tabBarIcon: ({ color, size }) => {
          const map: Record<string, keyof typeof Ionicons.glyphMap> = {
            Home: "home",
            Institutions: "business",
            Reports: "document-text",
            Inspections: "clipboard",
            Profile: "person",
          };
          return <Ionicons name={map[route.name] || "ellipse"} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home">
        {(props) => (
          <DistrictDashboardScreen
            {...props}
            data={data}
            refreshing={refreshing}
            onRefresh={onRefresh}
          />
        )}
      </Tab.Screen>
      <Tab.Screen name="Institutions">
        {() => <DistrictInstitutionsScreen data={data} />}
      </Tab.Screen>
      <Tab.Screen name="Reports">
        {() => <DistrictReportsScreen data={data} reload={reload} />}
      </Tab.Screen>
      <Tab.Screen name="Inspections">
        {() => <DistrictInspectionsScreen data={data} />}
      </Tab.Screen>
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function FieldTabs({ data, refreshing, onRefresh }: any) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textLight,
        tabBarStyle: { borderTopColor: COLORS.border, backgroundColor: COLORS.white },
        tabBarIcon: ({ color, size }) => {
          const map: Record<string, keyof typeof Ionicons.glyphMap> = {
            Home: "home",
            Tasks: "list",
            History: "time",
            Profile: "person",
          };
          return <Ionicons name={map[route.name] || "ellipse"} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home">
        {(props) => (
          <FieldDashboardScreen
            {...props}
            data={data}
            refreshing={refreshing}
            onRefresh={onRefresh}
          />
        )}
      </Tab.Screen>
      <Tab.Screen name="Tasks">
        {(props) => (
          <FieldTasksScreen
            {...props}
            data={data}
            refreshing={refreshing}
            onRefresh={onRefresh}
          />
        )}
      </Tab.Screen>
      <Tab.Screen name="History">
        {() => (
          <FieldHistoryScreen data={data} refreshing={refreshing} onRefresh={onRefresh} />
        )}
      </Tab.Screen>
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function InspectionTabs({ data, refreshing, onRefresh }: any) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textLight,
        tabBarStyle: { borderTopColor: COLORS.border, backgroundColor: COLORS.white },
        tabBarIcon: ({ color, size }) => {
          const map: Record<string, keyof typeof Ionicons.glyphMap> = {
            Home: "home",
            Inspections: "clipboard",
            History: "time",
            Profile: "person",
          };
          return <Ionicons name={map[route.name] || "ellipse"} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home">
        {(props) => (
          <InspectionDashboardScreen
            {...props}
            data={data}
            refreshing={refreshing}
            onRefresh={onRefresh}
          />
        )}
      </Tab.Screen>
      <Tab.Screen name="Inspections">
        {(props) => (
          <InspectionTasksScreen
            {...props}
            data={data}
            refreshing={refreshing}
            onRefresh={onRefresh}
          />
        )}
      </Tab.Screen>
      <Tab.Screen name="History">
        {() => (
          <InspectionHistoryScreen
            data={data}
            refreshing={refreshing}
            onRefresh={onRefresh}
          />
        )}
      </Tab.Screen>
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function AuthenticatedApp() {
  const { employee } = useAuth();
  const { data, refreshing, onRefresh, reload } = useMobileData();

  if (!employee) return null;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {employee.role === "District Officer" && (
        <Stack.Screen name="DistrictRoot" component={DistrictTabs} />
      )}
      {employee.role === "Field Officer" && (
        <Stack.Screen name="FieldRoot">
          {() => (
            <FieldTabs data={data} refreshing={refreshing} onRefresh={onRefresh} />
          )}
        </Stack.Screen>
      )}
      {employee.role === "Inspection Officer" && (
        <Stack.Screen name="InspectionRoot">
          {() => (
            <InspectionTabs data={data} refreshing={refreshing} onRefresh={onRefresh} />
          )}
        </Stack.Screen>
      )}

      <Stack.Screen name="FieldVisitFlow">
        {(props) => <FieldVisitFlowScreen {...props} reload={reload} />}
      </Stack.Screen>
      <Stack.Screen name="InspectionFlow">
        {(props) => <InspectionFlowScreen {...props} reload={reload} />}
      </Stack.Screen>
      <Stack.Screen name="Notifications">
        {() => (
          <NotificationsScreen
            notifications={data.notifications}
            refreshing={refreshing}
            onRefresh={onRefresh}
          />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
}

export function RootNavigator() {
  const { employee, loading } = useAuth();
  const [showSplash, setShowSplash] = useState(true);

  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: COLORS.bg,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {employee ? (
        <AuthenticatedApp />
      ) : (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          <Stack.Screen name="PublicAwareness" component={PublicAwarenessScreen} />
          <Stack.Screen name="OrgSelect" component={OrgSelectScreen} />
          <Stack.Screen name="RoleSelect" component={RoleSelectScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}

