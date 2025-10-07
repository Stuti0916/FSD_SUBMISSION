import React, { useState, useEffect } from 'react';
import './Practical3.css'; // Ensure this file exists too

const Practical3 = () => {
  const [currentDateTime, setCurrentDateTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="container">
      <h1 className="heading">Welcome to CHARUSAT!!!!</h1>
      <p className="date">It is {currentDateTime.toLocaleDateString()}</p>
      <p className="time">It is {currentDateTime.toLocaleTimeString()}</p>
    </div>
  );
};

export default Practical3;
