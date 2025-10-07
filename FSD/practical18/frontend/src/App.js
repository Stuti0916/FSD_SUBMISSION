import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { PinProvider } from './contexts/PinContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import CreatePin from './pages/CreatePin';
import PinDetail from './pages/PinDetail';
import BoardDetail from './pages/BoardDetail';
import CreateBoard from './pages/CreateBoard';
import Search from './pages/Search';
import SavedPins from './pages/SavedPins';
import MyBoards from './pages/MyBoards';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <PinProvider>
          <Router>
            <div className="min-h-screen bg-gray-50">
              <Navbar />
              <main className="pt-16">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/search" element={<Search />} />
                  <Route path="/pin/:id" element={<PinDetail />} />
                  <Route path="/board/:id" element={<BoardDetail />} />
                  <Route path="/user/:id" element={<Profile />} />
                  
                  {/* Protected Routes */}
                  <Route path="/create-pin" element={
                    <ProtectedRoute>
                      <CreatePin />
                    </ProtectedRoute>
                  } />
                  <Route path="/create-board" element={
                    <ProtectedRoute>
                      <CreateBoard />
                    </ProtectedRoute>
                  } />
                  <Route path="/saved" element={
                    <ProtectedRoute>
                      <SavedPins />
                    </ProtectedRoute>
                  } />
                  <Route path="/my-boards" element={
                    <ProtectedRoute>
                      <MyBoards />
                    </ProtectedRoute>
                  } />
                </Routes>
              </main>
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 4000,
                  style: {
                    background: '#363636',
                    color: '#fff',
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
            </div>
          </Router>
        </PinProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
