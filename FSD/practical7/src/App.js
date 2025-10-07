import React from "react";
import Sidebar from "./components/Sidebar";
import "./App.css";

function App() {
  // Change this to "admin" or "user" to test role-based access
  return <Sidebar role="admin" />;
}

export default App;
