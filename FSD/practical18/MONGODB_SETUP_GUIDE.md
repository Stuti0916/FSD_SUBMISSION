# MongoDB Setup Guide for Pinterest Clone

This guide provides step-by-step instructions for setting up MongoDB for the Pinterest Clone application, including database creation, collections setup, and query examples.

## 📋 Table of Contents
1. [MongoDB Installation](#mongodb-installation)
2. [Database Setup](#database-setup)
3. [Collections & Schema](#collections--schema)
4. [Indexes for Performance](#indexes-for-performance)
5. [Sample Data Insertion](#sample-data-insertion)
6. [Query Examples](#query-examples)
7. [Advanced Queries](#advanced-queries)
8. [MongoDB Atlas Setup](#mongodb-atlas-setup)

## 🚀 MongoDB Installation

### Option 1: Local Installation

#### macOS (using Homebrew)
```bash
# Install MongoDB Community Edition
brew tap mongodb/brew
brew install mongodb-community

# Start MongoDB service
brew services start mongodb-community

# Connect to MongoDB
mongosh
```

#### Ubuntu/Debian
```bash
# Import MongoDB public GPG key
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -

# Create list file for MongoDB
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list

# Update package database
sudo apt-get update

# Install MongoDB
sudo apt-get install -y mongodb-org

# Start MongoDB service
sudo systemctl start mongod
sudo systemctl enable mongod

# Connect to MongoDB
mongosh
```

#### Windows
1. Download MongoDB Community Server from [MongoDB Download Center](https://www.mongodb.com/try/download/community)
2. Run the installer and follow the setup wizard
3. Start MongoDB service from Services or command line:
```cmd
net start MongoDB
```

### Option 2: MongoDB Atlas (Cloud)
1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free account
3. Create a new cluster
4. Get your connection string

## 🗄️ Database Setup

### 1. Create Database and Collections

```javascript
// Connect to MongoDB
mongosh

// Switch to your database
use pinterest-clone

// Create collections (MongoDB creates them automatically when you insert data)
db.createCollection("users")
db.createCollection("pins")
db.createCollection("boards")
db.createCollection("comments")
```

### 2. Verify Collections
```javascript
// List all collections
show collections

// Check database stats
db.stats()
```

## 📊 Collections & Schema

### Users Collection
```javascript
// User document structure
{
  _id: ObjectId("..."),
  username: "johndoe",
  email: "john@example.com",
  password: "$2a$12$hashedpassword...",
  firstName: "John",
  lastName: "Doe",
  profilePicture: "https://cloudinary.com/profile.jpg",
  bio: "Creative designer and photographer",
  website: "https://johndoe.com",
  followers: [ObjectId("user1"), ObjectId("user2")],
  following: [ObjectId("user3"), ObjectId("user4")],
  boards: [ObjectId("board1"), ObjectId("board2")],
  savedPins: [ObjectId("pin1"), ObjectId("pin2")],
  isVerified: false,
  createdAt: ISODate("2024-01-01T00:00:00Z"),
  updatedAt: ISODate("2024-01-01T00:00:00Z")
}
```

### Pins Collection
```javascript
// Pin document structure
{
  _id: ObjectId("..."),
  title: "Beautiful Sunset",
  description: "Amazing sunset from my vacation in Hawaii",
  imageUrl: "https://cloudinary.com/sunset.jpg",
  imagePublicId: "pinterest-clone/pins/sunset_123",
  link: "https://example.com/sunset-photo",
  tags: ["sunset", "nature", "photography", "hawaii"],
  author: ObjectId("user_id"),
  boards: [ObjectId("board1"), ObjectId("board2")],
  likes: [
    { user: ObjectId("user1"), createdAt: ISODate("2024-01-01T00:00:00Z") },
    { user: ObjectId("user2"), createdAt: ISODate("2024-01-01T00:00:00Z") }
  ],
  saves: [
    { user: ObjectId("user3"), createdAt: ISODate("2024-01-01T00:00:00Z") }
  ],
  comments: [ObjectId("comment1"), ObjectId("comment2")],
  category: "photography",
  isPublic: true,
  views: 150,
  createdAt: ISODate("2024-01-01T00:00:00Z"),
  updatedAt: ISODate("2024-01-01T00:00:00Z")
}
```

### Boards Collection
```javascript
// Board document structure
{
  _id: ObjectId("..."),
  name: "Travel Inspiration",
  description: "Places I want to visit around the world",
  coverImage: "https://cloudinary.com/board-cover.jpg",
  owner: ObjectId("user_id"),
  pins: [ObjectId("pin1"), ObjectId("pin2"), ObjectId("pin3")],
  collaborators: [
    { 
      user: ObjectId("user2"), 
      role: "editor", 
      addedAt: ISODate("2024-01-01T00:00:00Z") 
    }
  ],
  isSecret: false,
  category: "travel",
  followers: [ObjectId("user3"), ObjectId("user4")],
  createdAt: ISODate("2024-01-01T00:00:00Z"),
  updatedAt: ISODate("2024-01-01T00:00:00Z")
}
```

### Comments Collection
```javascript
// Comment document structure
{
  _id: ObjectId("..."),
  content: "This is absolutely stunning! Where was this taken?",
  author: ObjectId("user_id"),
  pin: ObjectId("pin_id"),
  parentComment: null, // null for top-level comments
  replies: [ObjectId("reply1"), ObjectId("reply2")],
  likes: [
    { user: ObjectId("user2"), createdAt: ISODate("2024-01-01T00:00:00Z") }
  ],
  isEdited: false,
  editedAt: null,
  createdAt: ISODate("2024-01-01T00:00:00Z"),
  updatedAt: ISODate("2024-01-01T00:00:00Z")
}
```

## ⚡ Indexes for Performance

### Create Essential Indexes

```javascript
// Users collection indexes
db.users.createIndex({ email: 1 }, { unique: true })
db.users.createIndex({ username: 1 }, { unique: true })
db.users.createIndex({ "firstName": "text", "lastName": "text", "username": "text" })

// Pins collection indexes
db.pins.createIndex({ title: "text", description: "text", tags: "text" })
db.pins.createIndex({ author: 1, createdAt: -1 })
db.pins.createIndex({ category: 1 })
db.pins.createIndex({ createdAt: -1 })
db.pins.createIndex({ isPublic: 1 })
db.pins.createIndex({ "likes.user": 1 })
db.pins.createIndex({ "saves.user": 1 })

// Boards collection indexes
db.boards.createIndex({ name: "text", description: "text" })
db.boards.createIndex({ owner: 1, createdAt: -1 })
db.boards.createIndex({ category: 1 })
db.boards.createIndex({ isSecret: 1 })
db.boards.createIndex({ "followers": 1 })

// Comments collection indexes
db.comments.createIndex({ pin: 1, createdAt: -1 })
db.comments.createIndex({ author: 1 })
db.comments.createIndex({ parentComment: 1 })
db.comments.createIndex({ "likes.user": 1 })
```

### Verify Indexes
```javascript
// Check indexes for each collection
db.users.getIndexes()
db.pins.getIndexes()
db.boards.getIndexes()
db.comments.getIndexes()
```

## 📝 Sample Data Insertion

### 1. Insert Sample Users
```javascript
// Insert sample users
db.users.insertMany([
  {
    username: "alice_photographer",
    email: "alice@example.com",
    password: "$2a$12$hashedpassword1",
    firstName: "Alice",
    lastName: "Johnson",
    profilePicture: "",
    bio: "Professional photographer and travel enthusiast",
    website: "https://alice-photos.com",
    followers: [],
    following: [],
    boards: [],
    savedPins: [],
    isVerified: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    username: "bob_designer",
    email: "bob@example.com",
    password: "$2a$12$hashedpassword2",
    firstName: "Bob",
    lastName: "Smith",
    profilePicture: "",
    bio: "UI/UX Designer and creative thinker",
    website: "https://bobdesigns.com",
    followers: [],
    following: [],
    boards: [],
    savedPins: [],
    isVerified: false,
    createdAt: new Date(),
    updatedAt: new Date()
  }
])
```

### 2. Insert Sample Boards
```javascript
// Insert sample boards
db.boards.insertMany([
  {
    name: "Nature Photography",
    description: "Beautiful nature shots from around the world",
    coverImage: "",
    owner: ObjectId("alice_user_id"),
    pins: [],
    collaborators: [],
    isSecret: false,
    category: "photography",
    followers: [],
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: "UI Design Inspiration",
    description: "Modern UI designs and patterns",
    coverImage: "",
    owner: ObjectId("bob_user_id"),
    pins: [],
    collaborators: [],
    isSecret: false,
    category: "technology",
    followers: [],
    createdAt: new Date(),
    updatedAt: new Date()
  }
])
```

### 3. Insert Sample Pins
```javascript
// Insert sample pins
db.pins.insertMany([
  {
    title: "Mountain Sunset",
    description: "Breathtaking sunset over the Rocky Mountains",
    imageUrl: "https://cloudinary.com/mountain-sunset.jpg",
    imagePublicId: "pinterest-clone/pins/mountain-sunset-123",
    link: "https://example.com/mountain-photo",
    tags: ["sunset", "mountains", "nature", "landscape"],
    author: ObjectId("alice_user_id"),
    boards: [ObjectId("nature_board_id")],
    likes: [],
    saves: [],
    comments: [],
    category: "photography",
    isPublic: true,
    views: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "Modern Dashboard Design",
    description: "Clean and modern dashboard interface design",
    imageUrl: "https://cloudinary.com/dashboard-design.jpg",
    imagePublicId: "pinterest-clone/pins/dashboard-design-456",
    link: "https://example.com/dashboard-design",
    tags: ["ui", "design", "dashboard", "modern"],
    author: ObjectId("bob_user_id"),
    boards: [ObjectId("ui_board_id")],
    likes: [],
    saves: [],
    comments: [],
    category: "technology",
    isPublic: true,
    views: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  }
])
```

## 🔍 Query Examples

### 1. User Queries

```javascript
// Find user by email
db.users.findOne({ email: "alice@example.com" })

// Find user by username
db.users.findOne({ username: "alice_photographer" })

// Search users by name
db.users.find({
  $or: [
    { firstName: { $regex: "Alice", $options: "i" } },
    { lastName: { $regex: "Johnson", $options: "i" } },
    { username: { $regex: "alice", $options: "i" } }
  ]
})

// Get user with populated data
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
  }
])
```

### 2. Pin Queries

```javascript
// Get all public pins with pagination
db.pins.find({ isPublic: true })
  .sort({ createdAt: -1 })
  .skip(0)
  .limit(20)

// Search pins by text
db.pins.find({
  $text: { $search: "sunset nature" },
  isPublic: true
}).sort({ score: { $meta: "textScore" } })

// Get pins by category
db.pins.find({
  category: "photography",
  isPublic: true
}).sort({ createdAt: -1 })

// Get pins by author
db.pins.find({
  author: ObjectId("user_id"),
  isPublic: true
}).sort({ createdAt: -1 })

// Get pin with author information
db.pins.aggregate([
  { $match: { _id: ObjectId("pin_id") } },
  {
    $lookup: {
      from: "users",
      localField: "author",
      foreignField: "_id",
      as: "author"
    }
  },
  { $unwind: "$author" }
])
```

### 3. Board Queries

```javascript
// Get all public boards
db.boards.find({ isSecret: false })
  .sort({ createdAt: -1 })

// Get user's boards
db.boards.find({ owner: ObjectId("user_id") })
  .sort({ createdAt: -1 })

// Get board with pins
db.boards.aggregate([
  { $match: { _id: ObjectId("board_id") } },
  {
    $lookup: {
      from: "pins",
      localField: "pins",
      foreignField: "_id",
      as: "boardPins"
    }
  },
  {
    $lookup: {
      from: "users",
      localField: "owner",
      foreignField: "_id",
      as: "owner"
    }
  },
  { $unwind: "$owner" }
])

// Search boards by name
db.boards.find({
  $text: { $search: "travel inspiration" },
  isSecret: false
}).sort({ score: { $meta: "textScore" } })
```

### 4. Comment Queries

```javascript
// Get comments for a pin
db.comments.find({
  pin: ObjectId("pin_id"),
  parentComment: null
}).sort({ createdAt: -1 })

// Get comment with replies
db.comments.aggregate([
  { $match: { pin: ObjectId("pin_id"), parentComment: null } },
  {
    $lookup: {
      from: "users",
      localField: "author",
      foreignField: "_id",
      as: "author"
    }
  },
  {
    $lookup: {
      from: "comments",
      localField: "_id",
      foreignField: "parentComment",
      as: "replies"
    }
  },
  { $unwind: "$author" }
])

// Get comment replies
db.comments.find({
  parentComment: ObjectId("comment_id")
}).sort({ createdAt: 1 })
```

## 🚀 Advanced Queries

### 1. Analytics Queries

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
      savedPinCount: { $size: "$savedPins" },
      totalViews: { $sum: "$userPins.views" }
    }
  }
])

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
      commentCount: { $size: "$comments" },
      engagementScore: {
        $add: [
          { $multiply: [{ $size: "$likes" }, 1] },
          { $multiply: [{ $size: "$saves" }, 2] },
          { $multiply: [{ $size: "$comments" }, 3] }
        ]
      }
    }
  },
  {
    $sort: { engagementScore: -1 }
  },
  { $limit: 20 }
])

// Get category statistics
db.pins.aggregate([
  { $match: { isPublic: true } },
  {
    $group: {
      _id: "$category",
      count: { $sum: 1 },
      totalViews: { $sum: "$views" },
      avgViews: { $avg: "$views" }
    }
  },
  { $sort: { count: -1 } }
])
```

### 2. Recommendation Queries

```javascript
// Get recommended pins based on user's saved pins
db.pins.aggregate([
  {
    $match: {
      isPublic: true,
      author: { $ne: ObjectId("current_user_id") }
    }
  },
  {
    $lookup: {
      from: "users",
      localField: "author",
      foreignField: "_id",
      as: "author"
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
      createdAt: -1
    }
  },
  { $limit: 50 }
])

// Get pins from followed users
db.pins.aggregate([
  {
    $match: {
      isPublic: true,
      author: { $in: [ObjectId("followed_user1"), ObjectId("followed_user2")] }
    }
  },
  {
    $lookup: {
      from: "users",
      localField: "author",
      foreignField: "_id",
      as: "author"
    }
  },
  { $unwind: "$author" },
  {
    $sort: { createdAt: -1 }
  },
  { $limit: 30 }
])
```

### 3. Search and Filter Queries

```javascript
// Advanced search with filters
db.pins.aggregate([
  {
    $match: {
      $and: [
        { isPublic: true },
        { $text: { $search: "sunset nature" } },
        { category: { $in: ["photography", "nature"] } },
        { createdAt: { $gte: new Date("2024-01-01") } }
      ]
    }
  },
  {
    $lookup: {
      from: "users",
      localField: "author",
      foreignField: "_id",
      as: "author"
    }
  },
  { $unwind: "$author" },
  {
    $addFields: {
      likeCount: { $size: "$likes" },
      saveCount: { $size: "$saves" },
      commentCount: { $size: "$comments" }
    }
  },
  {
    $sort: { score: { $meta: "textScore" } }
  },
  { $limit: 20 }
])

// Get pins by multiple tags
db.pins.find({
  tags: { $all: ["sunset", "nature", "photography"] },
  isPublic: true
}).sort({ createdAt: -1 })
```

## ☁️ MongoDB Atlas Setup

### 1. Create Atlas Account
1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Sign up for a free account
3. Create a new project

### 2. Create Cluster
1. Click "Build a Database"
2. Choose "FREE" tier (M0)
3. Select your preferred cloud provider and region
4. Name your cluster (e.g., "pinterest-clone-cluster")
5. Click "Create"

### 3. Configure Database Access
1. Go to "Database Access" in the left sidebar
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Create username and password
5. Set privileges to "Read and write to any database"
6. Click "Add User"

### 4. Configure Network Access
1. Go to "Network Access" in the left sidebar
2. Click "Add IP Address"
3. Choose "Allow access from anywhere" (0.0.0.0/0) for development
4. Click "Confirm"

### 5. Get Connection String
1. Go to "Database" in the left sidebar
2. Click "Connect" on your cluster
3. Choose "Connect your application"
4. Copy the connection string
5. Replace `<password>` with your database user password

### 6. Update Environment Variables
```env
MONGODB_URI=mongodb+srv://username:password@pinterest-clone-cluster.xxxxx.mongodb.net/pinterest-clone?retryWrites=true&w=majority
```

## 🔧 Maintenance Queries

### 1. Database Cleanup
```javascript
// Remove old test data
db.pins.deleteMany({ title: { $regex: "test", $options: "i" } })
db.users.deleteMany({ email: { $regex: "test", $options: "i" } })

// Remove orphaned comments
db.comments.deleteMany({ pin: { $exists: false } })

// Remove empty boards
db.boards.deleteMany({ pins: { $size: 0 } })
```

### 2. Performance Monitoring
```javascript
// Check slow queries
db.setProfilingLevel(2, { slowms: 100 })
db.system.profile.find().sort({ ts: -1 }).limit(5)

// Check collection stats
db.pins.stats()
db.users.stats()
db.boards.stats()
db.comments.stats()

// Check index usage
db.pins.aggregate([{ $indexStats: {} }])
```

### 3. Data Validation
```javascript
// Validate user data
db.users.find({
  $or: [
    { email: { $exists: false } },
    { username: { $exists: false } },
    { password: { $exists: false } }
  ]
})

// Validate pin data
db.pins.find({
  $or: [
    { title: { $exists: false } },
    { imageUrl: { $exists: false } },
    { author: { $exists: false } }
  ]
})
```

This comprehensive guide should help you set up MongoDB for your Pinterest Clone application. The queries and examples provided cover all the essential operations you'll need for a fully functional Pinterest-like application.
