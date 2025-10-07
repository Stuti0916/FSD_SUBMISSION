import React, { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth, AuthProvider } from "./context/AuthProvider.jsx";
import Login from "./pages/Login.jsx";
import Sidebar from "./components/Sidebar.jsx";
import ChatWindow from "./components/ChatWindow.jsx";

function Shell() {
  const { user } = useAuth();
  const [active, setActive] = useState(null); // {chatId, peer}

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="app-shell">
      <Sidebar onOpenChat={setActive} active={active} />
      <div className="content">
        {active ? (
          <ChatWindow key={active.chatId} active={active} />
        ) : (
          <div className="empty-state">
            <h2>Welcome, {user.displayName || user.email} 👋</h2>
            <p>Select a chat or start a new one from the sidebar.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/*" element={<Shell />} />
      </Routes>
    </AuthProvider>
  );
}
