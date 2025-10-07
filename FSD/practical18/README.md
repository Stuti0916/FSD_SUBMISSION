# Pinterest Clone - MERN Stack Application

A full-featured Pinterest clone built with the MERN stack (MongoDB, Express.js, React, Node.js) featuring modern UI/UX design, real-time interactions, and professional-grade architecture.

## 🚀 Features

### Core Functionality
- **User Authentication**: JWT-based authentication with secure password hashing
- **Pin Management**: Create, view, like, save, and share pins
- **Board System**: Organize pins into custom boards
- **Search & Discovery**: Full-text search across pins, users, and boards
- **Social Features**: Follow users, like pins, save pins, comment system
- **Image Upload**: Cloudinary integration for image storage and optimization

### Technical Features
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Modern UI**: Framer Motion animations and smooth transitions
- **Infinite Scroll**: Efficient content loading with pagination
- **Real-time Updates**: Optimistic UI updates for better UX
- **Security**: Helmet.js, rate limiting, input validation
- **Performance**: Image optimization, lazy loading, caching

## 🛠️ Tech Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **Cloudinary** for image storage
- **Bcryptjs** for password hashing
- **Multer** for file uploads
- **Express Validator** for input validation

### Frontend
- **React 18** with functional components and hooks
- **React Router** for navigation
- **React Query** for data fetching and caching
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **React Hook Form** for form management
- **Axios** for HTTP requests

## 📦 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud)
- Cloudinary account
- Git

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   ```bash
   cp env.example .env
   ```
   
   Update `.env` with your configuration:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/pinterest-clone
   JWT_SECRET=your-super-secret-jwt-key
   FRONTEND_URL=http://localhost:3000
   CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
   CLOUDINARY_API_KEY=your-cloudinary-api-key
   CLOUDINARY_API_SECRET=your-cloudinary-api-secret
   ```

4. **Start the server**
   ```bash
   npm run dev
   ```

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

## 🗄️ MongoDB Setup & Queries

### Database Setup

1. **Install MongoDB**
   - **Local Installation**: Download from [MongoDB Community Server](https://www.mongodb.com/try/download/community)
   - **Cloud Option**: Use [MongoDB Atlas](https://www.mongodb.com/atlas) (recommended for production)

2. **Start MongoDB Service**
   ```bash
   # On macOS with Homebrew
   brew services start mongodb-community
   
   # On Ubuntu/Debian
   sudo systemctl start mongod
   
   # On Windows
   net start MongoDB
   ```

3. **Connect to MongoDB**
   ```bash
   mongosh
   ```

### Database Collections & Operations

#### 1. Users Collection
```javascript
// Create User
db.users.insertOne({
  username: "johndoe",
  email: "john@example.com",
  firstName: "John",
  lastName: "Doe",
  password: "$2a$12$hashedpassword",
  profilePicture: "",
  bio: "Creative designer",
  website: "https://johndoe.com",
  followers: [],
  following: [],
  boards: [],
  savedPins: [],
  isVerified: false,
  createdAt: new Date(),
  updatedAt: new Date()
})

// Find User by Email
db.users.findOne({ email: "john@example.com" })

// Update User Profile
db.users.updateOne(
  { _id: ObjectId("user_id") },
  { 
    $set: { 
      bio: "Updated bio",
      website: "https://newwebsite.com",
      updatedAt: new Date()
    }
  }
)

// Follow User
db.users.updateOne(
  { _id: ObjectId("follower_id") },
  { $push: { following: ObjectId("user_id") } }
)

db.users.updateOne(
  { _id: ObjectId("user_id") },
  { $push: { followers: ObjectId("follower_id") } }
)
```

#### 2. Pins Collection
```javascript
// Create Pin
db.pins.insertOne({
  title: "Beautiful Sunset",
  description: "Amazing sunset from my vacation",
  imageUrl: "https://cloudinary.com/image.jpg",
  imagePublicId: "cloudinary_id",
  link: "https://example.com",
  tags: ["sunset", "nature", "photography"],
  author: ObjectId("user_id"),
  boards: [ObjectId("board_id")],
  likes: [],
  saves: [],
  comments: [],
  category: "photography",
  isPublic: true,
  views: 0,
  createdAt: new Date(),
  updatedAt: new Date()
})

// Find Pins with Pagination
db.pins.find({ isPublic: true })
  .sort({ createdAt: -1 })
  .skip(0)
  .limit(20)
  .populate("author", "username firstName lastName profilePicture")

// Search Pins
db.pins.find({
  $text: { $search: "sunset nature" },
  isPublic: true
}).sort({ score: { $meta: "textScore" } })

// Like Pin
db.pins.updateOne(
  { _id: ObjectId("pin_id") },
  { 
    $push: { 
      likes: { 
        user: ObjectId("user_id"),
        createdAt: new Date()
      }
    }
  }
)

// Save Pin
db.pins.updateOne(
  { _id: ObjectId("pin_id") },
  { 
    $push: { 
      saves: { 
        user: ObjectId("user_id"),
        createdAt: new Date()
      }
    }
  }
)

// Get Pin Statistics
db.pins.aggregate([
  { $match: { _id: ObjectId("pin_id") } },
  {
    $project: {
      title: 1,
      likeCount: { $size: "$likes" },
      saveCount: { $size: "$saves" },
      commentCount: { $size: "$comments" },
      views: 1
    }
  }
])
```

#### 3. Boards Collection
```javascript
// Create Board
db.boards.insertOne({
  name: "Travel Inspiration",
  description: "Places I want to visit",
  coverImage: "",
  owner: ObjectId("user_id"),
  pins: [ObjectId("pin_id")],
  collaborators: [],
  isSecret: false,
  category: "travel",
  followers: [],
  createdAt: new Date(),
  updatedAt: new Date()
})

// Add Pin to Board
db.boards.updateOne(
  { _id: ObjectId("board_id") },
  { $push: { pins: ObjectId("pin_id") } }
)

// Remove Pin from Board
db.boards.updateOne(
  { _id: ObjectId("board_id") },
  { $pull: { pins: ObjectId("pin_id") } }
)

// Get Board with Pins
db.boards.findOne({ _id: ObjectId("board_id") })
  .populate("pins")
  .populate("owner", "username firstName lastName profilePicture")
```

#### 4. Comments Collection
```javascript
// Create Comment
db.comments.insertOne({
  content: "This is amazing!",
  author: ObjectId("user_id"),
  pin: ObjectId("pin_id"),
  parentComment: null,
  replies: [],
  likes: [],
  isEdited: false,
  createdAt: new Date(),
  updatedAt: new Date()
})

// Get Comments for Pin
db.comments.find({ 
  pin: ObjectId("pin_id"),
  parentComment: null 
})
.sort({ createdAt: -1 })
.populate("author", "username firstName lastName profilePicture")
.populate("replies")

// Like Comment
db.comments.updateOne(
  { _id: ObjectId("comment_id") },
  { 
    $push: { 
      likes: { 
        user: ObjectId("user_id"),
        createdAt: new Date()
      }
    }
  }
)
```

### MongoDB Indexes for Performance

```javascript
// Create indexes for better performance
db.users.createIndex({ email: 1 }, { unique: true })
db.users.createIndex({ username: 1 }, { unique: true })
db.users.createIndex({ "firstName": "text", "lastName": "text", "username": "text" })

db.pins.createIndex({ title: "text", description: "text", tags: "text" })
db.pins.createIndex({ author: 1, createdAt: -1 })
db.pins.createIndex({ category: 1 })
db.pins.createIndex({ createdAt: -1 })
db.pins.createIndex({ isPublic: 1 })

db.boards.createIndex({ name: "text", description: "text" })
db.boards.createIndex({ owner: 1, createdAt: -1 })
db.boards.createIndex({ category: 1 })
db.boards.createIndex({ isSecret: 1 })

db.comments.createIndex({ pin: 1, createdAt: -1 })
db.comments.createIndex({ author: 1 })
db.comments.createIndex({ parentComment: 1 })
```

### Advanced MongoDB Queries

#### 1. User Analytics
```javascript
// Get user statistics
db.users.aggregate([
  { $match: { _id: ObjectId("user_id") } },
  {
    $lookup: {
      from: "pins",
      localField: "_id",
      foreignField: "author",
      as: "userPins"
    }
  },
  {
    $lookup: {
      from: "boards",
      localField: "_id",
      foreignField: "owner",
      as: "userBoards"
    }
  },
  {
    $project: {
      username: 1,
      firstName: 1,
      lastName: 1,
      followerCount: { $size: "$followers" },
      followingCount: { $size: "$following" },
      pinCount: { $size: "$userPins" },
      boardCount: { $size: "$userBoards" },
      savedPinCount: { $size: "$savedPins" }
    }
  }
])
```

#### 2. Trending Pins
```javascript
// Get trending pins (most liked in last 7 days)
db.pins.aggregate([
  {
    $match: {
      createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      isPublic: true
    }
  },
  {
    $addFields: {
      likeCount: { $size: "$likes" },
      saveCount: { $size: "$saves" },
      commentCount: { $size: "$comments" }
    }
  },
  {
    $sort: { 
      likeCount: -1,
      saveCount: -1,
      commentCount: -1
    }
  },
  { $limit: 20 }
])
```

#### 3. Category-based Recommendations
```javascript
// Get pins by category with user preferences
db.pins.aggregate([
  {
    $match: {
      category: "photography",
      isPublic: true,
      author: { $ne: ObjectId("current_user_id") }
    }
  },
  {
    $lookup: {
      from: "users",
      localField: "author",
      foreignField: "_id",
      as: "authorInfo"
    }
  },
  {
    $addFields: {
      likeCount: { $size: "$likes" },
      saveCount: { $size: "$saves" }
    }
  },
  {
    $sort: { 
      likeCount: -1,
      createdAt: -1
    }
  },
  { $limit: 50 }
])
```

## 🚀 Deployment

### Firebase Deployment

1. **Install Firebase CLI**
   ```bash
   npm install -g firebase-tools
   ```

2. **Login to Firebase**
   ```bash
   firebase login
   ```

3. **Initialize Firebase in your project**
   ```bash
   firebase init
   ```

4. **Deploy to Firebase Hosting**
   ```bash
   firebase deploy
   ```

### Environment Variables for Production

Update your production environment variables:
```env
NODE_ENV=production
MONGODB_URI=your-mongodb-atlas-connection-string
JWT_SECRET=your-production-jwt-secret
FRONTEND_URL=https://your-firebase-app.web.app
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret
```

## 📱 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update user profile

### Pins
- `GET /api/pins` - Get all pins (with pagination and search)
- `POST /api/pins` - Create new pin
- `GET /api/pins/:id` - Get single pin
- `PUT /api/pins/:id` - Update pin
- `DELETE /api/pins/:id` - Delete pin
- `POST /api/pins/:id/like` - Like/unlike pin
- `POST /api/pins/:id/save` - Save/unsave pin

### Boards
- `GET /api/boards` - Get all boards
- `POST /api/boards` - Create new board
- `GET /api/boards/:id` - Get single board
- `PUT /api/boards/:id` - Update board
- `DELETE /api/boards/:id` - Delete board
- `POST /api/boards/:id/pins/:pinId` - Add pin to board
- `DELETE /api/boards/:id/pins/:pinId` - Remove pin from board

### Users
- `GET /api/users/:id` - Get user profile
- `GET /api/users/:id/pins` - Get user's pins
- `GET /api/users/:id/boards` - Get user's boards
- `POST /api/users/:id/follow` - Follow/unfollow user
- `POST /api/users/profile-picture` - Update profile picture

### Comments
- `POST /api/comments` - Create comment
- `GET /api/comments/pin/:pinId` - Get comments for pin
- `PUT /api/comments/:id` - Update comment
- `DELETE /api/comments/:id` - Delete comment
- `POST /api/comments/:id/like` - Like/unlike comment

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Pinterest for inspiration
- MongoDB for the excellent database
- React team for the amazing framework
- Tailwind CSS for the utility-first CSS framework
- All the open-source contributors who made this possible
