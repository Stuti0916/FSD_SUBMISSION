# Quick Start Guide - Pinterest Clone

## 🚀 Getting Started

Follow these steps to get your Pinterest Clone up and running in minutes!

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- Cloudinary account (for image uploads)
- Git

## 📦 Installation Steps

### 1. Clone and Setup Backend

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Copy environment file
cp env.example .env

# Edit .env file with your configuration
# Required: MONGODB_URI, JWT_SECRET, CLOUDINARY credentials

# Start the backend server
npm run dev
```

### 2. Setup Frontend

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start the frontend development server
npm start
```

### 3. Environment Configuration

Create a `.env` file in the backend directory with:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/pinterest-clone
JWT_SECRET=your-super-secret-jwt-key-change-this
FRONTEND_URL=http://localhost:3000
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret
```

## 🗄️ MongoDB Quick Setup

### Option 1: Local MongoDB
```bash
# Install MongoDB (macOS)
brew install mongodb-community
brew services start mongodb-community

# Connect and create database
mongosh
use pinterest-clone
```

### Option 2: MongoDB Atlas (Recommended)
1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create free account and cluster
3. Get connection string
4. Update `MONGODB_URI` in `.env`

## ☁️ Cloudinary Setup

1. Go to [Cloudinary](https://cloudinary.com)
2. Create free account
3. Get your credentials from dashboard
4. Update `.env` with Cloudinary credentials

## 🎯 Features Included

✅ **User Authentication**
- Registration and login
- JWT-based authentication
- Profile management

✅ **Pin Management**
- Create, view, edit, delete pins
- Image upload with Cloudinary
- Like and save functionality
- Search and filtering

✅ **Board System**
- Create and manage boards
- Add pins to boards
- Board following

✅ **Social Features**
- Follow users
- Comment system
- User profiles

✅ **Modern UI**
- Responsive design
- Smooth animations
- Mobile-friendly
- Pinterest-like layout

## 🔧 Available Scripts

### Backend
```bash
npm start          # Start production server
npm run dev        # Start development server with nodemon
```

### Frontend
```bash
npm start          # Start development server
npm run build      # Build for production
npm test           # Run tests
```

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Pins
- `GET /api/pins` - Get all pins
- `POST /api/pins` - Create pin
- `GET /api/pins/:id` - Get single pin
- `POST /api/pins/:id/like` - Like pin
- `POST /api/pins/:id/save` - Save pin

### Boards
- `GET /api/boards` - Get all boards
- `POST /api/boards` - Create board
- `GET /api/boards/:id` - Get single board

### Users
- `GET /api/users/:id` - Get user profile
- `POST /api/users/:id/follow` - Follow user

## 🚀 Deployment

### Firebase Hosting
```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase
firebase init

# Deploy
firebase deploy
```

### Environment Variables for Production
Update your production environment:
```env
NODE_ENV=production
MONGODB_URI=your-mongodb-atlas-connection-string
JWT_SECRET=your-production-jwt-secret
FRONTEND_URL=https://your-firebase-app.web.app
```

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Check if MongoDB is running
   - Verify connection string in `.env`
   - Ensure network access in Atlas

2. **Image Upload Issues**
   - Verify Cloudinary credentials
   - Check file size limits
   - Ensure proper file format

3. **Authentication Issues**
   - Check JWT_SECRET is set
   - Verify token expiration
   - Clear browser storage

4. **CORS Errors**
   - Update FRONTEND_URL in `.env`
   - Check CORS configuration

## 📱 Testing the Application

1. **Register a new account**
2. **Create your first pin**
3. **Create a board**
4. **Add pins to board**
5. **Search for content**
6. **Follow other users**

## 🎨 Customization

### Styling
- Modify `tailwind.config.js` for theme changes
- Update colors in `src/index.css`
- Customize components in `src/components/`

### Features
- Add new pin categories
- Implement notifications
- Add real-time updates
- Enhance search functionality

## 📚 Additional Resources

- [MongoDB Setup Guide](./MONGODB_SETUP_GUIDE.md)
- [Full Documentation](./README.md)
- [API Documentation](./API_DOCS.md)

## 🤝 Support

If you encounter any issues:
1. Check the troubleshooting section
2. Review the MongoDB setup guide
3. Verify all environment variables
4. Check console for error messages

## 🎉 You're All Set!

Your Pinterest Clone is now ready to use. Start creating pins, boards, and connecting with other users!

---

**Happy Coding! 🚀**
