
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  Outlet,
} from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import AdminSupportChat from "./pages/AdminSupportChat";
import AppLayout from "./components/AppLayout";
import AppmobileLayout from "./components/AppmobileLayout";
import AdminLayout from "./components/AdminLayout";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminTransactions from "./pages/AdminTransactions";
import AdminDashboard from "./pages/AdminDashboard";
import AdminDeposits from "./pages/AdminDeposits";
import AdminRoute from "./components/AdminRoute";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Support from "./pages/Support";
import Settings from "./pages/Settings";
import Deposit from "./pages/Deposit";
import ATMCard from "./pages/ATMCard";
import ATMCardPayment from "./pages/ATMCardPayment";
import AdminATMCardReviews from "./pages/AdminATMCardReviews";
import TaxPin from "./pages/TaxPin";
import Remittance from "./pages/Remittance.jsx";
import AdminRemittances from "./pages/AdminRemittances.jsx";
import AdminTaxPins from "./pages/AdminTaxPins";
import AdminUsers from "./pages/AdminUsers";
import Withdrawal from "./pages/Withdrawal";
import InvestmentWithdrawal from "./pages/InvestmentWithdrawal";
import Investments from "./pages/Investments";
import AdminInvestments from "./pages/AdminInvestments";
import AdminInvestmentWithdrawals from "./pages/AdminInvestmentWithdrawals";
import AdminPaymentInstructions from "./pages/AdminPaymentInstructions";
import AdminLoans from "./pages/AdminLoans";
import Loans from "./pages/Loans";
import LoanApplication from "./pages/LoanApplication";
import { Toaster } from "react-hot-toast";

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
}

// Landing route — shows landing for guests, redirects logged-in users
function LandingRoute() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/dashboard" replace />;
  return <LandingPage />;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Landing page at root — public */}
      <Route path="/" element={<LandingRoute />} />

      {/* Auth */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />

      <Route
        path="/forgot-password"
        element={
          <PublicRoute>
            <ForgotPassword />
          </PublicRoute>
        }
      />
      <Route
        path="/reset-password"
        element={
          <PublicRoute>
            <ResetPassword />
          </PublicRoute>
        }
      />

      {/* Admin — one layout route, children swap only */}
      <Route
        element={
          <ProtectedRoute>
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          </ProtectedRoute>
        }
      >
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/transactions" element={<AdminTransactions />} />
        <Route path="/admin/deposits" element={<AdminDeposits />} />
        <Route path="/admin/atm-cards" element={<AdminATMCardReviews />} />
        <Route path="/admin/remittances" element={<AdminRemittances />} />
        <Route path="/admin/tax-pins" element={<AdminTaxPins />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/admin/loans" element={<AdminLoans />} />
        <Route path="/admin/investments" element={<AdminInvestments />} />
        <Route
          path="/admin/investment-withdrawals"
          element={<AdminInvestmentWithdrawals />}
        />
        <Route
          path="/admin/payment-instructions"
          element={<AdminPaymentInstructions />}
        />
        <Route path="/admin/support" element={<AdminSupportChat />} />
      </Route>

      {/* User app */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout>
              <AppmobileLayout>
                <Outlet />
              </AppmobileLayout>
            </AppLayout>
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/support" element={<Support />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/investments" element={<Investments />} />
        <Route path="/loans" element={<Loans />} />
        <Route path="/loan-application" element={<LoanApplication />} />
        <Route path="/deposit" element={<Deposit />} />
        <Route path="/withdrawal" element={<Withdrawal />} />
        <Route
          path="/investment-withdrawal"
          element={<InvestmentWithdrawal />}
        />
        <Route
          path="/my-requests"
          element={<Navigate to="/withdrawal" replace />}
        />
        <Route path="/cards" element={<ATMCard />} />
        <Route path="/cards/payment/:id" element={<ATMCardPayment />} />
        <Route path="/remittance" element={<Remittance />} />
        <Route path="/tax-pin" element={<TaxPin />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster position="top-center" />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;