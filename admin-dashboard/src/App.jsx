import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

import Login from "./pages/Login";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import MoneyRequests from "./pages/MoneyRequests";
import BloodApprovals from "./pages/BloodApprovals";
import OrganApprovals from "./pages/OrganApprovals";
import AllRequests from "./pages/AllRequests";
import Hospitals from "./pages/Hospitals";
import Users from "./pages/Users";
import Doctors from "./pages/Doctors";
import Blogs from "./pages/Blogs";

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600" />
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function Protected({ children }) {
  return (
    <PrivateRoute>
      <Layout>{children}</Layout>
    </PrivateRoute>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route path="/" element={<Protected><Dashboard /></Protected>} />
      <Route path="/money-requests" element={<Protected><MoneyRequests /></Protected>} />
      <Route path="/blood-approvals" element={<Protected><BloodApprovals /></Protected>} />
      <Route path="/organ-approvals" element={<Protected><OrganApprovals /></Protected>} />
      <Route path="/all-requests" element={<Protected><AllRequests /></Protected>} />
      <Route path="/hospitals" element={<Protected><Hospitals /></Protected>} />
      <Route path="/users" element={<Protected><Users /></Protected>} />
      <Route path="/doctors" element={<Protected><Doctors /></Protected>} />
      <Route path="/blogs" element={<Protected><Blogs /></Protected>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}