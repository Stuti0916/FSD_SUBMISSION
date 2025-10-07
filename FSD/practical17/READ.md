# practical17 — Tuition Admin Panel

Express + MongoDB CRUD app with a polished UI to manage student records.

## Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

## Setup
1. Clone or create the folder `practical17`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment in `.env`:
   ```
   PORT=3000
   MONGODB_URI=mongodb://127.0.0.1:27017/practical17
   ```
4. Run MongoDB locally or use an Atlas connection string.

## Run
- Development (with auto-reload): `npm run dev`
- Production: `npm start`
- Open `http://localhost:3000`

## API
- `GET /api/students` (optional `?q=search`)
- `GET /api/students/:id`
- `POST /api/students` (JSON body)
- `PUT /api/students/:id`
- `DELETE /api/students/:id`

## Database Integration (Step-by-step)
1. Create `.env` with `MONGODB_URI`.
2. The server reads `.env` via `dotenv` in `src/server.js`.
3. `connectToDatabase` in `src/config/db.js` uses `mongoose.connect(MONGODB_URI)`.
4. `Student` model defined in `src/models/Student.js` with a unique email index.
5. CRUD operations in `src/routes/students.js` call Mongoose methods.
6. Frontend in `public/` calls `/api/students` endpoints.

## Notes
- Email must be unique; duplicate creates 409.
- Basic search across name, email, phone, course.
