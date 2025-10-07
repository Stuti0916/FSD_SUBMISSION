import express from 'express';
import { Student } from '../models/Student.js';

export const studentsRouter = express.Router();

// List all students
studentsRouter.get('/', async (req, res) => {
  try {
    const { q } = req.query;
    const query = q
      ? {
          $or: [
            { name: { $regex: q, $options: 'i' } },
            { email: { $regex: q, $options: 'i' } },
            { phone: { $regex: q, $options: 'i' } },
            { course: { $regex: q, $options: 'i' } }
          ]
        }
      : {};
    const students = await Student.find(query).sort({ createdAt: -1 });
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch students', error: err.message });
  }
});

// Get by id
studentsRouter.get('/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (err) {
    res.status(400).json({ message: 'Invalid ID', error: err.message });
  }
});

// Create
studentsRouter.post('/', async (req, res) => {
  try {
    const student = await Student.create(req.body);
    res.status(201).json(student);
  } catch (err) {
    const code = err.code === 11000 ? 409 : 400;
    res.status(code).json({ message: 'Failed to create student', error: err.message });
  }
});

// Update
studentsRouter.put('/:id', async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (err) {
    const code = err.code === 11000 ? 409 : 400;
    res.status(code).json({ message: 'Failed to update student', error: err.message });
  }
});

// Delete
studentsRouter.delete('/:id', async (req, res) => {
  try {
    const result = await Student.findByIdAndDelete(req.params.id);
    if (!result) return res.status(404).json({ message: 'Student not found' });
    res.json({ message: 'Student deleted' });
  } catch (err) {
    res.status(400).json({ message: 'Failed to delete student', error: err.message });
  }
});