const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const Todo = require("./models/todo");
const User = require("./models/user");
const { authenticate, JWT_SECRET } = require("./middleware/auth");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/todo_app";

app.use(cors());
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`, req.body || req.params || "");
  next();
});

// Connect MongoDB with basic error handling
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected");
    console.log("Database:", MONGO_URI);
  })
  .catch((err) => {
    console.error("MongoDB connection error", err?.message || err);
    process.exit(1);
  });

// Helper function to validate MongoDB ObjectId
const isValidObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

// Routes
app.get("/", (req, res) => {
  res.json({ status: "ok", message: "To-Do API Running!" });
});

// Handle old route paths (for backward compatibility)
app.get("/todos", (req, res) => {
  res.status(404).json({ 
    message: "Route not found. Please use /api/todos instead. Make sure you are authenticated." 
  });
});

app.post("/add", (req, res) => {
  res.status(404).json({ 
    message: "Route not found. Please use /api/todos instead. Make sure you are authenticated." 
  });
});

// ========== AUTHENTICATION ROUTES ==========

// Register
app.post("/api/auth/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (username.trim().length < 3) {
      return res.status(400).json({ message: "Username must be at least 3 characters" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    // Check if user exists
    const existingUser = await User.findOne({ $or: [{ email: email.toLowerCase().trim() }, { username: username.trim() }] });
    if (existingUser) {
      if (existingUser.email === email.toLowerCase().trim()) {
        return res.status(400).json({ message: "Email already registered" });
      }
      if (existingUser.username === username.trim()) {
        return res.status(400).json({ message: "Username already taken" });
      }
    }

    // Hash password before creating user (avoiding pre-save hook issues)
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({ 
      username: username.trim(), 
      email: email.toLowerCase().trim(), 
      password: hashedPassword
    });
    await user.save();

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: "7d" });

    res.status(201).json({
      message: "User registered successfully",
      token,
      user: { id: user._id, username: user.username, email: user.email }
    });
  } catch (err) {
    console.error("Error registering user:", err);
    console.error("Error details:", JSON.stringify(err, null, 2));
    
    // Handle MongoDB duplicate key error
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern || {})[0];
      return res.status(400).json({ 
        message: `${field === 'email' ? 'Email' : 'Username'} already exists` 
      });
    }
    
    // Handle validation errors
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    
    // Check if MongoDB is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ 
        message: "Database not connected. Please try again in a moment." 
      });
    }
    
    res.status(500).json({ 
      message: err.message || "Internal server error",
      error: process.env.NODE_ENV === 'development' ? err.toString() : undefined
    });
  }
});

// Login
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: "7d" });

    res.json({
      message: "Login successful",
      token,
      user: { id: user._id, username: user.username, email: user.email }
    });
  } catch (err) {
    console.error("Error logging in", err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ========== PROTECTED TODO ROUTES ==========

// Add new task
app.post("/api/todos", authenticate, async (req, res) => {
  try {
    const { task } = req.body;
    if (!task || !task.trim()) {
      return res.status(400).json({ message: "Task is required" });
    }
    const newTodo = new Todo({ task: task.trim(), user: req.user._id });
    await newTodo.save();
    return res.status(201).json({ message: "Task added", todo: newTodo });
  } catch (err) {
    console.error("Error adding task", err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// Get all tasks (with search and filter)
app.get("/api/todos", authenticate, async (req, res) => {
  try {
    const { search, filter } = req.query;
    let query = { user: req.user._id };

    // Apply filter
    if (filter === "active") {
      query.completed = false;
    } else if (filter === "completed") {
      query.completed = true;
    }

    // Apply search
    if (search && search.trim()) {
      query.task = { $regex: search.trim(), $options: "i" };
    }

    const todos = await Todo.find(query).sort({ createdAt: -1 });
    return res.json(todos);
  } catch (err) {
    console.error("Error fetching tasks", err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// Update task
app.put("/api/todos/:id", authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { task } = req.body;
    
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }
    
    if (!task || !task.trim()) {
      return res.status(400).json({ message: "Task is required" });
    }
    
    const updated = await Todo.findOneAndUpdate(
      { _id: id, user: req.user._id },
      { task: task.trim() },
      { new: true }
    );
    
    if (!updated) {
      return res.status(404).json({ message: "Task not found" });
    }
    
    return res.json({ message: "Task updated", todo: updated });
  } catch (err) {
    console.error("Error updating task", err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// Mark complete
app.put("/api/todos/:id/complete", authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }
    const updated = await Todo.findOneAndUpdate(
      { _id: id, user: req.user._id },
      { completed: true },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ message: "Task not found" });
    }
    return res.json({ message: "Task completed", todo: updated });
  } catch (err) {
    console.error("Error completing task", err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// Delete
app.delete("/api/todos/:id", authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }
    const deleted = await Todo.findOneAndDelete({ _id: id, user: req.user._id });
    if (!deleted) {
      return res.status(404).json({ message: "Task not found" });
    }
    return res.json({ message: "Task deleted" });
  } catch (err) {
    console.error("Error deleting task", err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
