import React, { useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../constants/theme";
import { useAuth } from "../contexts/AuthContext";
import { useMobileData } from "../hooks/useMobileData";
import { useCompanyMobileData } from "../hooks/useCompanyMobileData";
import { useOrgMobileData } from "../hooks/useOrgMobileData";

// Auth & Public
import { SplashScreen } from "../screens/auth/SplashScreen";
import { WelcomeScreen } from "../screens/auth/WelcomeScreen";
import { OrgSelectScreen } from "../screens/auth/OrgSelectScreen";
import { RoleSelectScreen } from "../screens/auth/RoleSelectScreen";
import { LoginScreen } from "../screens/auth/LoginScreen";
import { ForgotPasswordScreen } from "../screens/auth/ForgotPasswordScreen";
import { PublicAwarenessScreen } from "../screens/public/PublicAwarenessScreen";
import { LearnAndPlayScreen } from "../screens/public/LearnAndPlayScreen";
import { HumanAICompanionScreen } from "../screens/public/HumanAICompanionScreen";

// Shared
import { ProfileScreen } from "../screens/shared/ProfileScreen";
import { NotificationsScreen } from "../screens/shared/NotificationsScreen";
import { BatchQrScannerScreen } from "../screens/shared/BatchQrScannerScreen";

// Government: District Officer
import { DistrictDashboardScreen } from "../screens/district/DistrictDashboardScreen";
import { DistrictInstitutionsScreen } from "../screens/district/DistrictInstitutionsScreen";
import { DistrictReportsScreen } from "../screens/district/DistrictReportsScreen";
import { DistrictInspectionsScreen } from "../screens/district/DistrictInspectionsScreen";

// Government: Field Officer
import { FieldDashboardScreen } from "../screens/field/FieldDashboardScreen";
import { FieldTasksScreen } from "../screens/field/FieldTasksScreen";
import { FieldVisitFlowScreen } from "../screens/field/FieldVisitFlowScreen";
import { FieldHistoryScreen } from "../screens/field/FieldHistoryScreen";

// Government: Inspection Officer
import { InspectionDashboardScreen } from "../screens/inspection/InspectionDashboardScreen";
import { InspectionTasksScreen } from "../screens/inspection/InspectionTasksScreen";
import { InspectionFlowScreen } from "../screens/inspection/InspectionFlowScreen";
import { InspectionHistoryScreen } from "../screens/inspection/InspectionHistoryScreen";

// Company: Production Operator
import { ProductionDashboardScreen } from "../screens/company/production/ProductionDashboardScreen";
import { ProductionTasksScreen } from "../screens/company/production/ProductionTasksScreen";
import { ProductionEntryScreen } from "../screens/company/production/ProductionEntryScreen";
import { ProductionHistoryScreen } from "../screens/company/production/ProductionHistoryScreen";

// Company: QC Inspector
import { QcDashboardScreen } from "../screens/company/qc/QcDashboardScreen";
import { QcBatchesScreen } from "../screens/company/qc/QcBatchesScreen";
import { QcInspectionFlowScreen } from "../screens/company/qc/QcInspectionFlowScreen";
import { QcHistoryScreen } from "../screens/company/qc/QcHistoryScreen";

// Company: Dispatch Staff
import { DispatchDashboardScreen } from "../screens/company/dispatch/DispatchDashboardScreen";
import { DispatchOrdersScreen } from "../screens/company/dispatch/DispatchOrdersScreen";
import { DispatchFlowScreen } from "../screens/company/dispatch/DispatchFlowScreen";
import { DispatchHistoryScreen } from "../screens/company/dispatch/DispatchHistoryScreen";

// Educational Institution
import { InstitutionRoleDashboardScreen } from "../screens/org/institution/InstitutionRoleDashboardScreen";
import { InstitutionReceiveSupplyScreen } from "../screens/org/institution/InstitutionReceiveSupplyScreen";
import { InstitutionDistributionScreen } from "../screens/org/institution/InstitutionDistributionScreen";
import { InstitutionStockScreen } from "../screens/org/institution/InstitutionStockScreen";

// Warehouse
import { WarehouseRoleDashboardScreen } from "../screens/org/warehouse/WarehouseRoleDashboardScreen";
import { WarehouseReceiveGoodsScreen } from "../screens/org/warehouse/WarehouseReceiveGoodsScreen";
import { WarehouseStockUpdateScreen } from "../screens/org/warehouse/WarehouseStockUpdateScreen";
import { WarehousePickingDispatchScreen } from "../screens/org/warehouse/WarehousePickingDispatchScreen";

// Logistic Partner
import { LogisticsRoleDashboardScreen } from "../screens/org/logistics/LogisticsRoleDashboardScreen";
import { LogisticsTripScreen } from "../screens/org/logistics/LogisticsTripScreen";
import { LogisticsDeliveryConfirmScreen } from "../screens/org/logistics/LogisticsDeliveryConfirmScreen";
import { LogisticsFleetScreen } from "../screens/org/logistics/LogisticsFleetScreen";

// NGO
import { NgoRoleDashboardScreen } from "../screens/org/ngo/NgoRoleDashboardScreen";
import { NgoFieldWorkerOpsScreen } from "../screens/org/ngo/NgoFieldWorkerOpsScreen";
import { NgoHealthEducatorOpsScreen } from "../screens/org/ngo/NgoHealthEducatorOpsScreen";
import { NgoSurveyOfficerOpsScreen } from "../screens/org/ngo/NgoSurveyOfficerOpsScreen";
import { NgoReportsScreen, NgoTasksScreen } from "../screens/org/ngo/NgoReportsTasksScreen";

// Healthcare Organization
import { HealthcareRoleDashboardScreen } from "../screens/org/healthcare/HealthcareRoleDashboardScreen";
import { HealthcareWorkerOpsScreen } from "../screens/org/healthcare/HealthcareWorkerOpsScreen";
import { PharmacistStorekeeperOpsScreen } from "../screens/org/healthcare/PharmacistStorekeeperOpsScreen";
import { FacilityInspectorOpsScreen } from "../screens/org/healthcare/FacilityInspectorOpsScreen";
import {
  HealthcareReportsScreen,
  HealthcareTasksScreen,
} from "../screens/org/healthcare/HealthcareTasksReportsScreen";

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

function ProductionTabs({ data, refreshing, onRefresh }: any) {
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
            Tasks: "checkbox",
            Batches: "layers",
            Profile: "person",
          };
          return <Ionicons name={map[route.name] || "ellipse"} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home">
        {(props) => (
          <ProductionDashboardScreen
            {...props}
            data={data}
            refreshing={refreshing}
            onRefresh={onRefresh}
          />
        )}
      </Tab.Screen>
      <Tab.Screen name="Tasks">
        {(props) => (
          <ProductionTasksScreen
            {...props}
            data={data}
            refreshing={refreshing}
            onRefresh={onRefresh}
          />
        )}
      </Tab.Screen>
      <Tab.Screen name="Batches">
        {() => (
          <ProductionHistoryScreen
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

function QcTabs({ data, refreshing, onRefresh }: any) {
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
            Batches: "layers",
            Reports: "document-text",
            Profile: "person",
          };
          return <Ionicons name={map[route.name] || "ellipse"} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home">
        {(props) => (
          <QcDashboardScreen
            {...props}
            data={data}
            refreshing={refreshing}
            onRefresh={onRefresh}
          />
        )}
      </Tab.Screen>
      <Tab.Screen name="Batches">
        {(props) => (
          <QcBatchesScreen
            {...props}
            data={data}
            refreshing={refreshing}
            onRefresh={onRefresh}
          />
        )}
      </Tab.Screen>
      <Tab.Screen name="Reports">
        {() => (
          <QcHistoryScreen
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

function DispatchTabs({ data, refreshing, onRefresh }: any) {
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
            Orders: "clipboard",
            Dispatch: "car",
            Profile: "person",
          };
          return <Ionicons name={map[route.name] || "ellipse"} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home">
        {(props) => (
          <DispatchDashboardScreen
            {...props}
            data={data}
            refreshing={refreshing}
            onRefresh={onRefresh}
          />
        )}
      </Tab.Screen>
      <Tab.Screen name="Orders">
        {(props) => (
          <DispatchOrdersScreen
            {...props}
            data={data}
            refreshing={refreshing}
            onRefresh={onRefresh}
          />
        )}
      </Tab.Screen>
      <Tab.Screen name="Dispatch">
        {() => (
          <DispatchHistoryScreen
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
        {(props) => (
          <NotificationsScreen
            {...props}
            notifications={data.notifications}
            refreshing={refreshing}
            onRefresh={onRefresh}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="BatchQrScanner" component={BatchQrScannerScreen} />
    </Stack.Navigator>
  );
}

function CompanyAuthenticatedApp() {
  const { companyEmployee } = useAuth();
  const { data, refreshing, onRefresh, reload } = useCompanyMobileData();

  if (!companyEmployee) return null;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {companyEmployee.role === "Production Operator" && (
        <Stack.Screen name="ProductionRoot">
          {() => (
            <ProductionTabs data={data} refreshing={refreshing} onRefresh={onRefresh} />
          )}
        </Stack.Screen>
      )}
      {companyEmployee.role === "QC Inspector" && (
        <Stack.Screen name="QcRoot">
          {() => (
            <QcTabs data={data} refreshing={refreshing} onRefresh={onRefresh} />
          )}
        </Stack.Screen>
      )}
      {companyEmployee.role === "Dispatch Staff" && (
        <Stack.Screen name="DispatchRoot">
          {() => (
            <DispatchTabs data={data} refreshing={refreshing} onRefresh={onRefresh} />
          )}
        </Stack.Screen>
      )}

      <Stack.Screen name="ProductionEntry">
        {(props) => (
          <ProductionEntryScreen {...props} products={data.products} reload={reload} />
        )}
      </Stack.Screen>
      <Stack.Screen name="QcInspectionFlow">
        {(props) => (
          <QcInspectionFlowScreen {...props} templates={data.qcTemplates} reload={reload} />
        )}
      </Stack.Screen>
      <Stack.Screen name="DispatchFlow">
        {(props) => (
          <DispatchFlowScreen {...props} batches={data.batches} reload={reload} />
        )}
      </Stack.Screen>
      <Stack.Screen name="Notifications">
        {(props) => (
          <NotificationsScreen
            {...props}
            notifications={data.notifications}
            refreshing={refreshing}
            onRefresh={onRefresh}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="BatchQrScanner" component={BatchQrScannerScreen} />
    </Stack.Navigator>
  );
}

function InstitutionTabs({ data, refreshing, onRefresh, reload }: any) {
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
            Stock: "cube",
            History: "hand-left",
            Profile: "person",
          };
          return <Ionicons name={map[route.name] || "ellipse"} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home">
        {(props) => <InstitutionRoleDashboardScreen {...props} data={data} refreshing={refreshing} onRefresh={onRefresh} />}
      </Tab.Screen>
      <Tab.Screen name="Stock">
        {() => <InstitutionStockScreen data={data} refreshing={refreshing} onRefresh={onRefresh} reload={reload} />}
      </Tab.Screen>
      <Tab.Screen name="History">
        {(props) => <InstitutionDistributionScreen {...props} reload={reload} />}
      </Tab.Screen>
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function WarehouseTabs({ data, refreshing, onRefresh, reload }: any) {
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
            Tasks: "barcode",
            Stock: "layers",
            Profile: "person",
          };
          return <Ionicons name={map[route.name] || "ellipse"} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home">
        {(props) => <WarehouseRoleDashboardScreen {...props} data={data} refreshing={refreshing} onRefresh={onRefresh} />}
      </Tab.Screen>
      <Tab.Screen name="Tasks">
        {() => <WarehousePickingDispatchScreen data={data} refreshing={refreshing} onRefresh={onRefresh} reload={reload} />}
      </Tab.Screen>
      <Tab.Screen name="Stock">
        {() => <WarehouseStockUpdateScreen data={data} refreshing={refreshing} onRefresh={onRefresh} reload={reload} />}
      </Tab.Screen>
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function LogisticsTabs({ data, refreshing, onRefresh, reload }: any) {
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
            Trips: "navigate",
            Fleet: "car",
            Profile: "person",
          };
          return <Ionicons name={map[route.name] || "ellipse"} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home">
        {(props) => <LogisticsRoleDashboardScreen {...props} data={data} refreshing={refreshing} onRefresh={onRefresh} />}
      </Tab.Screen>
      <Tab.Screen name="Trips">
        {(props) => <LogisticsTripScreen {...props} data={data} refreshing={refreshing} onRefresh={onRefresh} reload={reload} />}
      </Tab.Screen>
      <Tab.Screen name="Fleet">
        {() => <LogisticsFleetScreen data={data} refreshing={refreshing} onRefresh={onRefresh} reload={reload} />}
      </Tab.Screen>
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function NgoTabs({ data, refreshing, onRefresh, reload }: any) {
  const { orgEmployee } = useAuth();
  const role = orgEmployee?.role;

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
            Operations: "apps",
            Reports: "bar-chart",
            Profile: "person",
          };
          return <Ionicons name={map[route.name] || "ellipse"} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home">
        {(props) => (
          <NgoRoleDashboardScreen
            {...props}
            data={data}
            refreshing={refreshing}
            onRefresh={onRefresh}
            reload={reload}
          />
        )}
      </Tab.Screen>
      <Tab.Screen name="Tasks">
        {() => <NgoTasksScreen data={data} reload={reload} />}
      </Tab.Screen>
      <Tab.Screen
        name="Operations"
        options={{
          title:
            role === "Field Worker"
              ? "Distribute"
              : role === "Health Educator"
              ? "Sessions"
              : "Surveys",
        }}
      >
        {(props) =>
          role === "Health Educator" ? (
            <NgoHealthEducatorOpsScreen {...props} data={data} reload={reload} />
          ) : role === "Survey Officer" ? (
            <NgoSurveyOfficerOpsScreen {...props} data={data} reload={reload} />
          ) : (
            <NgoFieldWorkerOpsScreen {...props} data={data} reload={reload} />
          )
        }
      </Tab.Screen>
      <Tab.Screen name="Reports">
        {() => <NgoReportsScreen data={data} />}
      </Tab.Screen>
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function HealthcareTabs({ data, refreshing, onRefresh, reload }: any) {
  const { orgEmployee } = useAuth();
  const role = orgEmployee?.role;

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
            Operations: "medkit",
            Reports: "bar-chart",
            Profile: "person",
          };
          return <Ionicons name={map[route.name] || "ellipse"} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home">
        {(props) => (
          <HealthcareRoleDashboardScreen
            {...props}
            data={data}
            refreshing={refreshing}
            onRefresh={onRefresh}
            reload={reload}
          />
        )}
      </Tab.Screen>
      <Tab.Screen name="Tasks">
        {() => <HealthcareTasksScreen data={data} reload={reload} />}
      </Tab.Screen>
      <Tab.Screen
        name="Operations"
        options={{
          title:
            role === "Pharmacist / Storekeeper"
              ? "Stock"
              : role === "Health Educator"
              ? "Education"
              : role === "Facility Inspector"
              ? "Inspect"
              : "Provide",
        }}
      >
        {(props) =>
          role === "Pharmacist / Storekeeper" ? (
            <PharmacistStorekeeperOpsScreen {...props} data={data} reload={reload} />
          ) : role === "Health Educator" ? (
            <NgoHealthEducatorOpsScreen {...props} data={data} reload={reload} />
          ) : role === "Facility Inspector" ? (
            <FacilityInspectorOpsScreen {...props} data={data} reload={reload} />
          ) : (
            <HealthcareWorkerOpsScreen {...props} data={data} reload={reload} />
          )
        }
      </Tab.Screen>
      <Tab.Screen name="Reports">
        {() => <HealthcareReportsScreen data={data} />}
      </Tab.Screen>
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function OrgAuthenticatedApp() {
  const { orgEmployee } = useAuth();
  const { data, refreshing, onRefresh, reload } = useOrgMobileData();

  if (!orgEmployee) return null;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {orgEmployee.org_type === "institution" && (
        <Stack.Screen name="InstitutionRoot">
          {() => <InstitutionTabs data={data} refreshing={refreshing} onRefresh={onRefresh} reload={reload} />}
        </Stack.Screen>
      )}
      {orgEmployee.org_type === "warehouse" && (
        <Stack.Screen name="WarehouseRoot">
          {() => <WarehouseTabs data={data} refreshing={refreshing} onRefresh={onRefresh} reload={reload} />}
        </Stack.Screen>
      )}
      {orgEmployee.org_type === "logistics" && (
        <Stack.Screen name="LogisticsRoot">
          {() => <LogisticsTabs data={data} refreshing={refreshing} onRefresh={onRefresh} reload={reload} />}
        </Stack.Screen>
      )}
      {orgEmployee.org_type === "ngo" && (
        <Stack.Screen name="NgoRoot">
          {() => <NgoTabs data={data} refreshing={refreshing} onRefresh={onRefresh} reload={reload} />}
        </Stack.Screen>
      )}
      {orgEmployee.org_type === "healthcare" && (
        <Stack.Screen name="HealthcareRoot">
          {() => <HealthcareTabs data={data} refreshing={refreshing} onRefresh={onRefresh} reload={reload} />}
        </Stack.Screen>
      )}

      <Stack.Screen name="InstitutionReceiveSupply">
        {(props) => <InstitutionReceiveSupplyScreen {...props} reload={reload} />}
      </Stack.Screen>
      <Stack.Screen name="InstitutionDistribution">
        {(props) => <InstitutionDistributionScreen {...props} reload={reload} />}
      </Stack.Screen>
      <Stack.Screen name="WarehouseReceiveGoods">
        {(props) => <WarehouseReceiveGoodsScreen {...props} reload={reload} />}
      </Stack.Screen>
      <Stack.Screen name="LogisticsDeliveryConfirm">
        {(props) => <LogisticsDeliveryConfirmScreen {...props} reload={reload} />}
      </Stack.Screen>
      <Stack.Screen name="Notifications">
        {(props) => <NotificationsScreen {...props} notifications={data.notifications} refreshing={refreshing} onRefresh={onRefresh} />}
      </Stack.Screen>
      <Stack.Screen name="BatchQrScanner" component={BatchQrScannerScreen} />
    </Stack.Navigator>
  );
}

export function RootNavigator() {
  const { employee, companyEmployee, orgEmployee, loading } = useAuth();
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
      ) : companyEmployee ? (
        <CompanyAuthenticatedApp />
      ) : orgEmployee ? (
        <OrgAuthenticatedApp />
      ) : (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          <Stack.Screen name="PublicAwareness" component={PublicAwarenessScreen} />
          <Stack.Screen name="LearnAndPlay" component={LearnAndPlayScreen} />
          <Stack.Screen name="HumanAICompanion" component={HumanAICompanionScreen} />
          <Stack.Screen name="OrgSelect" component={OrgSelectScreen} />
          <Stack.Screen name="RoleSelect" component={RoleSelectScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}
