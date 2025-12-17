import React, { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { SocketProvider } from './contexts/SocketContext';
import { AdventureProvider } from './contexts/AdventureContext';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HMRStatus from './components/HMRStatus';
import { setupGlobalErrorHandling, setupPerformanceMonitoring } from './utils/logger';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AdventureGenerator from './pages/AdventureGenerator';
import AdventureDetail from './pages/AdventureDetail';
import AdventureHistory from './pages/AdventureHistory';
import Events from './pages/Events';
import EventDetail from './pages/EventDetail';
import CreateEvent from './pages/CreateEvent';
import Profile from './pages/Profile';
import Friends from './pages/Friends';
import Leaderboard from './pages/Leaderboard';
import Notifications from './pages/Notifications';
import AgentChat from './pages/AgentChat';
import PythonTools from './pages/PythonTools';
import UserInventory from './pages/UserInventory';
import GroupChat from './pages/GroupChat';
import GroupChats from './pages/GroupChats';



// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  const location = useLocation();
  const pathname = location?.pathname || '/';
  const isAuthRoute = pathname === '/login' || pathname === '/register';
  useEffect(() => {
    // Setup global error handling and performance monitoring
    setupGlobalErrorHandling();
    setupPerformanceMonitoring();
  }, []);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <SocketProvider>
            <AdventureProvider>
                <div style={{ minHeight: '100vh', position: 'relative', overflow: 'hidden', background: 'var(--gray-900)' }}>
                  {/* Animated Background Layer */}
                  <div className="fixed animated-bg" style={{ top: 0, left: 0, right: 0, bottom: 0, opacity: 0.3 }} />
                  {/* Subtle pattern overlay */}
                  <div className="fixed" style={{ top: 0, left: 0, right: 0, bottom: 0, backgroundImage: "url('data:image/svg+xml,%3Csvg width=%2260%22 height=%2260%22 viewBox=%220 0 60 60%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg fill=%22none%22 fill-rule=%22evenodd%22%3E%3Cg fill=%22%239C92AC%22 fill-opacity=%220.05%22%3E%3Ccircle cx=%2230%22 cy=%2230%22 r=%222%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')", opacity: 0.1 }} />
                  {/* Gradient Orbs */}
                  <div className="fixed rounded-full" style={{ top: '-4rem', left: '25%', width: '24rem', height: '24rem', background: '#a855f7', mixBlendMode: 'multiply', filter: 'blur(80px)', opacity: 0.2, animation: 'pulse 3s ease-in-out infinite' }} />
                  <div className="fixed rounded-full" style={{ top: '10%', right: '20%', width: '24rem', height: '24rem', background: '#10b981', mixBlendMode: 'multiply', filter: 'blur(80px)', opacity: 0.2, animation: 'pulse 3s ease-in-out infinite', animationDelay: '2s' }} />
                  <div className="fixed rounded-full" style={{ bottom: '-4rem', left: '50%', width: '24rem', height: '24rem', background: '#d946ef', mixBlendMode: 'multiply', filter: 'blur(80px)', opacity: 0.2, animation: 'pulse 3s ease-in-out infinite', animationDelay: '4s' }} />
                  
                  <Navbar />
                  <main className={`${isAuthRoute ? 'pt-0 pb-0' : ''}`} style={{ position: 'relative', zIndex: 10, paddingTop: isAuthRoute ? 0 : '5rem', paddingBottom: isAuthRoute ? 0 : '5rem' }}>
                      <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<Home />} />
                    <Route path="/home" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    
                    {/* Protected Routes */}
                    <Route path="/dashboard" element={
                      <ProtectedRoute>
                        <Dashboard />
                      </ProtectedRoute>
                    } />
                    <Route path="/adventure/generate" element={
                      <ProtectedRoute>
                        <AdventureGenerator />
                      </ProtectedRoute>
                    } />
                    <Route path="/adventure/:id" element={
                      <ProtectedRoute>
                        <AdventureDetail />
                      </ProtectedRoute>
                    } />
                    <Route path="/adventures" element={
                      <ProtectedRoute>
                        <AdventureHistory />
                      </ProtectedRoute>
                    } />
                    <Route path="/events" element={
                      <ProtectedRoute>
                        <Events />
                      </ProtectedRoute>
                    } />
                    <Route path="/events/:id" element={
                      <ProtectedRoute>
                        <EventDetail />
                      </ProtectedRoute>
                    } />
                    <Route path="/events/create" element={
                      <ProtectedRoute>
                        <CreateEvent />
                      </ProtectedRoute>
                    } />
                    <Route path="/profile" element={
                      <ProtectedRoute>
                        <Profile />
                      </ProtectedRoute>
                    } />
                    <Route path="/friends" element={
                      <ProtectedRoute>
                        <Friends />
                      </ProtectedRoute>
                    } />
                    <Route path="/leaderboard" element={
                      <ProtectedRoute>
                        <Leaderboard />
                      </ProtectedRoute>
                    } />
                    <Route path="/notifications" element={
                      <ProtectedRoute>
                        <Notifications />
                      </ProtectedRoute>
                    } />
                    <Route path="/agent" element={
                      <ProtectedRoute>
                        <AgentChat />
                      </ProtectedRoute>
                    } />
                    <Route path="/python-tools" element={
                      <ProtectedRoute>
                        <PythonTools />
                      </ProtectedRoute>
                    } />
                    <Route path="/inventory" element={
                      <ProtectedRoute>
                        <UserInventory />
                      </ProtectedRoute>
                    } />
                    <Route path="/group-chats" element={
                      <ProtectedRoute>
                        <GroupChats />
                      </ProtectedRoute>
                    } />
                    <Route path="/group-chats/:id" element={
                      <ProtectedRoute>
                        <GroupChat />
                      </ProtectedRoute>
                    } />
                      </Routes>
                </main>
                <Footer />
                <Toaster
                  position="top-right"
                  toastOptions={{
                    duration: 4000,
                    style: {
                      background: 'rgba(0, 0, 0, 0.8)',
                      backdropFilter: 'blur(10px)',
                      color: '#fff',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      borderRadius: '12px',
                    },
                    success: {
                      duration: 3000,
                      iconTheme: {
                        primary: '#10B981',
                        secondary: '#fff',
                      },
                    },
                    error: {
                      duration: 5000,
                      iconTheme: {
                        primary: '#EF4444',
                        secondary: '#fff',
                      },
                    },
                  }}
                />
                <HMRStatus />
              </div>
          </AdventureProvider>
        </SocketProvider>
      </AuthProvider>
    </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
