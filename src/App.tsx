import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';
import Header from './components/Header';
import Footer from './components/Footer';

// Pages
import LoginPage          from './pages/LoginPage';
import RegisterPage       from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import Home               from './pages/Home';
import ServicesPage       from './pages/ServicesPage';

import './App.css';

/* ---- Route guards ---- */
const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center',
        justifyContent: 'center', background: 'var(--bg)',
      }}>
        <div>
          <div style={{
            width: 44, height: 44, borderRadius: '50%', margin: '0 auto 1rem',
            border: '3px solid var(--navy)', borderTopColor: 'transparent',
            animation: 'spin 0.8s linear infinite',
          }} />
          <p style={{ color: 'var(--navy)', fontFamily: 'DM Sans, sans-serif', textAlign: 'center' }}>
            Зареждане...
          </p>
        </div>
      </div>
    );
  }

  return currentUser ? <>{children}</> : <Navigate to="/login" replace />;
};

const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, loading } = useAuth();
  if (loading) return null;
  return currentUser ? <Navigate to="/home" replace /> : <>{children}</>;
};

/* ---- App shell with Header + Footer ---- */
const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
    <Header />
    <main style={{ flex: 1 }}>
      {children}
    </main>
    <Footer />
  </div>
);

/* ---- Router ---- */
const AppRoutes: React.FC = () => (
  <Routes>
    {/* Public auth routes */}
    <Route path="/login" element={
      <PublicRoute><LoginPage /></PublicRoute>
    } />
    <Route path="/register" element={
      <PublicRoute><RegisterPage /></PublicRoute>
    } />
    <Route path="/forgot-password" element={
      <PublicRoute><ForgotPasswordPage /></PublicRoute>
    } />

    {/* Protected app routes */}
    <Route path="/home" element={
      <PrivateRoute>
        <AppShell><Home /></AppShell>
      </PrivateRoute>
    } />
    <Route path="/services" element={
      <PrivateRoute>
        <AppShell><ServicesPage /></AppShell>
      </PrivateRoute>
    } />

    {/* Fallbacks */}
    <Route path="/"  element={<Navigate to="/home"  replace />} />
    <Route path="*"  element={<Navigate to="/home"  replace />} />
  </Routes>
);

const App: React.FC = () => (
  <BrowserRouter>
    <AuthProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            fontFamily: 'DM Sans, sans-serif',
            borderRadius: '10px',
            fontSize: '0.9rem',
            color: 'var(--navy)',
          },
        }}
      />
      <AppRoutes />
    </AuthProvider>
  </BrowserRouter>
);

export default App;
