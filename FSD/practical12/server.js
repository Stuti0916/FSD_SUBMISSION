
const express = require("express");
const bodyParser = require("body-parser");
const path = require("path");

const app = express();
const PORT = 12000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// Serve index.html
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "index.html"));
});

// Handle calculation
app.post("/calculate", (req, res) => {
  let { num1, num2, operation } = req.body;

  // Convert to numbers
  num1 = parseFloat(num1);
  num2 = parseFloat(num2);

  // Validation
  if (isNaN(num1) || isNaN(num2)) {
    return res.send(`<h2>❌ Invalid input! Please enter valid numbers.</h2>
                     <a href="/">Go Back</a>`);
  }

  let result;
  switch (operation) {
    case "add":
      result = num1 + num2;
      break;
    case "subtract":
      result = num1 - num2;
      break;
    case "multiply":
      result = num1 * num2;
      break;
    case "divide":
      result = num2 !== 0 ? num1 / num2 : "Cannot divide by zero!";
      break;
    default:
      result = "Unknown operation";
  }

  res.send(`
    <h2>✅ Result: ${result}</h2>
    <a href="/">🔙 Go Back</a>
  `);
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

