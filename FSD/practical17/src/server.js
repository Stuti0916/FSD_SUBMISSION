import express from 'express';
import morgan from 'morgan';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectToDatabase } from './config/db.js';
import { Student } from './models/Student.js';
import mongoose from 'mongoose';
import { studentsRouter } from './routes/students.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://stuti17:stuti090317@cluster17.4eocd16.mongodb.net/practical17?retryWrites=true&w=majority&appName=Cluster17';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.join(__dirname, '..', 'public');

// Middleware
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));
app.use(express.static(publicDir));

// API Routes
app.use('/api/students', studentsRouter);

// Health
app.get('/api/health', (_req, res) => {
  const states = ['disconnected','connected','connecting','disconnecting'];
  const ready = mongoose.connection.readyState;
  res.json({ ok: true, dbState: states[ready] || 'unknown' });
});

// Frontend fallback using RegExp (avoids path-to-regexp wildcard issues, excludes /api)
app.get(/^\/(?!api).*/, (_req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

// Start: serve UI immediately; connect DB in background
(function bootstrap() {
  app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
  });

  (async () => {
    try {
      await connectToDatabase(MONGODB_URI);
      const count = await Student.countDocuments();
      if (count === 0) {
        await Student.insertMany([
          { name: 'Aarav Shah', email: 'aarav@example.com', phone: '+91 90000 00001', course: 'Mathematics', feesPaid: true, notes: 'Top performer' },
          { name: 'Mira Patel', email: 'mira@example.com', phone: '+91 90000 00002', course: 'Science', feesPaid: false, notes: 'Needs help in physics' }
        ]);
        console.log('🌱 Seeded demo students');
      }
    } catch (err) {
      console.error('⚠️ Database connection failed. UI is up, API may error until DB connects.');
      console.error(err?.message || err);
    }
  })();
})();