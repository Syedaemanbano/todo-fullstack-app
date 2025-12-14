# 📝 To-Do Application

A full-stack To-Do application built with React, Node.js, Express, and MongoDB. Features JWT authentication, CRUD operations, search, filters, and a clean, modern UI.

## ✨ Features

- ✅ **CRUD Operations** - Create, Read, Update, Delete, and Complete tasks
- 🔐 **JWT Authentication** - Secure user registration and login
- 🔍 **Search Functionality** - Search tasks by keyword
- 🎯 **Filters** - Filter tasks by All, Active, or Completed
- 🎨 **Clean UI** - Modern, responsive design with dark theme
- ⚡ **No Page Reload** - Smooth, single-page application experience
- 🔒 **Protected Routes** - User-specific task management

## 🚀 Tech Stack

### Frontend
- React 19
- Axios for API calls
- CSS3 with modern styling

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- Node.js (v14 or higher)
- npm or yarn
- MongoDB (local installation or MongoDB Atlas account)

## 🛠️ Installation

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd Mega_Project
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/todo_app
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

Create a `.env` file in the `frontend` directory (optional):

```env
REACT_APP_API_BASE=http://localhost:5000
```

## 🚀 Running the Application

### 1. Start MongoDB

Make sure MongoDB is running on your system:

**Windows:**
```powershell
# If installed as a service, it should start automatically
# Or start manually:
mongod --dbpath "C:\data\db"
```

**macOS/Linux:**
```bash
sudo systemctl start mongod
# or
mongod
```

### 2. Start Backend Server

```bash
cd backend
npm start
```

The backend server will run on `http://localhost:5000`

### 3. Start Frontend Development Server

Open a new terminal:

```bash
cd frontend
npm start
```

The frontend will open automatically at `http://localhost:3000`

## 📖 Usage

### Authentication

1. **Register a New Account**
   - Click "Sign Up" on the login page
   - Enter username, email, and password (min 6 characters)
   - Click "Sign Up"

2. **Login**
   - Enter your email and password
   - Click "Sign In"

### Managing Tasks

1. **Add a Task**
   - Type your task in the input field
   - Press Enter or click "Add"

2. **Edit a Task**
   - Click the "✏️ Edit" button on any task
   - Modify the task text
   - Press Enter to save or Escape to cancel

3. **Complete a Task**
   - Click "✓ Complete" on any active task
   - The task will be marked as completed

4. **Delete a Task**
   - Click "🗑️ Delete" on any task
   - Confirm the deletion

5. **Search Tasks**
   - Use the search box to filter tasks by keyword
   - Search is case-insensitive

6. **Filter Tasks**
   - Click "All" to show all tasks
   - Click "Active" to show only incomplete tasks
   - Click "Completed" to show only completed tasks

## 🔌 API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
  ```json
  {
    "username": "john_doe",
    "email": "john@example.com",
    "password": "password123"
  }
  ```

- `POST /api/auth/login` - Login user
  ```json
  {
    "email": "john@example.com",
    "password": "password123"
  }
  ```

### Tasks (Protected - Requires JWT Token)

- `GET /api/todos?filter=all&search=keyword` - Get all tasks
  - Query params: `filter` (all/active/completed), `search` (keyword)

- `POST /api/todos` - Create a new task
  ```json
  {
    "task": "Buy groceries"
  }
  ```

- `PUT /api/todos/:id` - Update a task
  ```json
  {
    "task": "Buy groceries and cook dinner"
  }
  ```

- `PUT /api/todos/:id/complete` - Mark task as completed

- `DELETE /api/todos/:id` - Delete a task

**Note:** All task endpoints require authentication. Include the JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## 📁 Project Structure

```
Mega_Project/
├── backend/
│   ├── models/
│   │   ├── todo.js          # Todo model
│   │   └── user.js          # User model
│   ├── middleware/
│   │   └── auth.js          # JWT authentication middleware
│   ├── index.js             # Express server and routes
│   ├── package.json
│   └── .env                 # Environment variables
├── frontend/
│   ├── src/
│   │   ├── App.js           # Main React component
│   │   ├── App.css          # Styles
│   │   └── index.js         # React entry point
│   ├── public/
│   ├── package.json
│   └── .env                 # Environment variables (optional)
└── README.md
```

## 🔒 Security Features

- Passwords are hashed using bcryptjs
- JWT tokens expire after 7 days
- Protected API routes require valid JWT tokens
- User-specific task isolation (users can only see their own tasks)

## 🎨 UI Features

- Dark theme with gradient background
- Responsive design for mobile and desktop
- Smooth animations and transitions
- Intuitive user interface
- Real-time task count badge
- Visual status indicators (Open/Done pills)

## 🐛 Troubleshooting

### MongoDB Connection Issues

- Ensure MongoDB is running: `Get-Service MongoDB` (Windows)
- Check your `MONGO_URI` in the `.env` file
- Verify MongoDB is accessible on the default port (27017)

### Authentication Issues

- Clear browser localStorage and try logging in again
- Check that JWT_SECRET is set in backend `.env`
- Verify token is being sent in request headers

### CORS Errors

- Ensure backend CORS is properly configured
- Check that frontend API_BASE matches backend URL

## 📝 License

This project is open source and available under the MIT License.

## 👨‍💻 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Contact

For questions or support, please open an issue in the repository.

---

**Happy Task Managing! 🎉**


