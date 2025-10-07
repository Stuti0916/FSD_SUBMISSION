// server.js
const express = require("express");
const path = require("path");
const mainRoutes = require("./routes/mainRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// ✅ Serve static frontend files before defining routes
app.use(express.static(path.join(__dirname, "public")));

// ✅ Use main routes
app.use("/", mainRoutes);

// ✅ 404 fallback (in case no route matches)
app.use((req, res) => {
  res.status(404).send("<h2>404 - Page Not Found</h2>");
});

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
