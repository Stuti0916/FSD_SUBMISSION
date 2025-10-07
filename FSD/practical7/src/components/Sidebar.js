import React, { useState } from "react";
import "./Sidebar.css";
import { FaBars } from "react-icons/fa";

const Sidebar = ({ role }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [active, setActive] = useState("Home");

  const toggleSidebar = () => setIsOpen(!isOpen);

  const menuItems = [
    { name: "Home", access: ["user", "admin"] },
    { name: "About", access: ["user", "admin"] },
    { name: "Contact", access: ["user", "admin"] },
    { name: "Admin Panel", access: ["admin"] },
  ];

  return (
    <div className="container">
      <div className="menu-icon" onClick={toggleSidebar}>
        <FaBars />
      </div>

      <div className={`sidebar ${isOpen ? "open" : ""}`}>
        {menuItems
          .filter((item) => item.access.includes(role))
          .map((item) => (
            <button
              key={item.name}
              className={active === item.name ? "active" : ""}
              onClick={() => setActive(item.name)}
            >
              {item.name}
            </button>
          ))}
      </div>

      <div className="content">
        <h1>Welcome to My Website</h1>
        <p>This is the main content of the webpage.</p>
      </div>
    </div>
  );
};

export default Sidebar;
