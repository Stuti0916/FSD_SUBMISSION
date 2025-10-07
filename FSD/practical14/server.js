const express = require("express");
const uploadRoutes = require("./routes/uploadRoutes");

const app = express();
const PORT = 5000;

// Use routes
app.use("/api", uploadRoutes);

// Global error handling middleware
app.use((err, req, res, next) => {
  if (err.message.includes("File too large")) {
    return res.status(400).json({ error: "File too large! Max size is 2MB." });
  }
  if (err.message.includes("PDF")) {
    return res.status(400).json({ error: "Only PDF files are allowed!" });
  }
  res.status(500).json({ error: "Something went wrong!" });
});

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
