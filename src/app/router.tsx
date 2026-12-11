import { createHashRouter, Navigate } from "react-router-dom";

import AuthLayout from "../layouts/AuthLayout";
import DashboardLayout from "../layouts/DashboardLayout";

import LoginPage from "../pages/Auth/Login";
import RegisterPage from "../pages/Auth/Register";

import DashboardPage from "../pages/Dashboard";
import DevicesPage from "../pages/Devices";
import DeviceDetailsPage from "../pages/Devices/DeviceDetailsPage";
import AnalyticsPage from "../pages/Analytics";
import AutomationsPage from "../pages/Automations";
import SettingsPage from "../pages/Settings";

import ProtectedRoute from "../routes/ProtectedRoute";
import PublicRoute from "../routes/PublicRoute";
import DisplayPage from "../pages/Display";
import MonitoringPage from "../pages/Monitoring";
import InventoryPage from "../pages/Inventory";
import ComponentsPage from "../pages/Inventory/ComponentsPage";
import PurchasesPage from "../pages/Inventory/PurchasesPage";
import MovementsPage from "../pages/Inventory/MovementsPage";

const router = createHashRouter([
	// Public Routes
	{
		path: "/display",
		element: <DisplayPage />,
	},
	{
		element: <PublicRoute />,
		children: [
			{
				element: <AuthLayout />,
				children: [
					{
						path: "/login",
						element: <LoginPage />,
					},
					{
						path: "/register",
						element: <RegisterPage />,
					},
				],
			},
		],
	},

	// Protected Routes
	{
		element: <ProtectedRoute />,
		children: [
			{
				path: "/",
				element: <DashboardLayout />,
				children: [
					{
						index: true,
						element: <DashboardPage />,
					},
					{
						path: "devices",
						children: [
							{
								index: true,
								element: <DevicesPage />,
							},
							{
								path: ":deviceCode",
								element: <DeviceDetailsPage />,
							},
						],
					},
					{
						path: "inventory",
						element: <InventoryPage />,
					},
					{
						path: "inventory/components",
						element: <ComponentsPage />,
					},
					{
						path: "inventory/purchases",
						element: <PurchasesPage />,
					},
					{
						path: "inventory/movements",
						element: <MovementsPage />,
					},
					{
						path: "analytics",
						element: <AnalyticsPage />,
					},
					{
						path: "monitoring",
						element: <MonitoringPage />,
					},
					{
						path: "automations",
						element: <AutomationsPage />,
					},
					{
						path: "settings",
						element: <SettingsPage />,
					},
				],
			},
		],
	},

	// Fallback Route
	{
		path: "*",
		element: <Navigate to="/" replace />,
	},
]);

export default router;
