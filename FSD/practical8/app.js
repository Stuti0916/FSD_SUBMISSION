// app.js
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(express.static('public'));
app.use(express.json());

// Serve HTML
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// Load current count
app.get('/api/count', (req, res) => {
  const data = JSON.parse(fs.readFileSync('./data/count.json'));
  res.json({ count: data.count });
});

// Update count
app.post('/api/update', (req, res) => {
  let { count } = req.body;
  fs.writeFileSync('./data/count.json', JSON.stringify({ count }));
  res.json({ message: 'Count updated successfully', count });
});

// Reset count
app.post('/api/reset', (req, res) => {
  fs.writeFileSync('./data/count.json', JSON.stringify({ count: 0 }));
  res.json({ message: 'Count reset', count: 0 });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
