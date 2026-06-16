import { Router, Switch, Route, Redirect } from "wouter";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import Layout from "./components/Layout";
import Login    from "./pages/Login";
import Signup   from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Predict  from "./pages/Predict";
import History  from "./pages/History";
import FeatureImportance from "./pages/FeatureImportance";

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { token } = useAuth();
  if (!token) return <Redirect to="/login" />;
  return (
    <Layout>
      <Component />
    </Layout>
  );
}

function AppRoutes() {
  const { token } = useAuth();
  return (
    <Switch>
      <Route path="/login"    component={Login} />
      <Route path="/signup"   component={Signup} />
      <Route path="/dashboard"><ProtectedRoute component={Dashboard} /></Route>
      <Route path="/predict">  <ProtectedRoute component={Predict} /></Route>
      <Route path="/history">  <ProtectedRoute component={History} /></Route>
      <Route path="/feature-importance"><ProtectedRoute component={FeatureImportance} /></Route>
      <Route>
        {token ? <Redirect to="/dashboard" /> : <Redirect to="/login" />}
      </Route>
    </Switch>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}
