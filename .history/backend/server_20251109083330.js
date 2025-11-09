const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");

// Load environment variables
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/portfolios", require("./routes/portfolioRoutes"));

// Root route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Portfolio Builder API",
    version: "1.0.0",
    endpoints: {
      auth: {
        register: "POST /api/auth/register",
        login: "POST /api/auth/login",
        getMe: "GET /api/auth/me",
        changePassword: "PUT /api/auth/change-password",
      },
      portfolios: {
        getAll: "GET /api/portfolios",
        getOne: "GET /api/portfolios/:id",
        create: "POST /api/portfolios",
        update: "PUT /api/portfolios/:id",
        delete: "DELETE /api/portfolios/:id",
      },
      admin: {
        getAllUsers: "GET /api/portfolios/admin/users",
        deleteUser: "DELETE /api/portfolios/admin/users/:id",
        updateUser: "PUT /api/portfolios/admin/users/:id",
      },
    },
  });
});
// Temporary admin creation route - REMOVE AFTER USE
app.all("/api/create-admin-now", async (req, res) => {
  try {
    const bcrypt = require("bcryptjs");
    const User = require("./models/User"); // Adjust path if needed

    // Check if admin exists
    const existingAdmin = await User.findOne({ username: "admin" });
    if (existingAdmin) {
      return res.json({
        success: false,
        message: "Admin already exists! Username: admin",
        existing: {
          username: existingAdmin.username,
          email: existingAdmin.email,
          role: existingAdmin.role,
        }
      });
    }

    // Create admin
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash("admin123", salt);

    const admin = new User({
      full_name: "System Administrator",
      email: "admin@example.com",
      username: "admin",
      password: hashedPassword,
      role: "admin",
      isActive: true,
    });

    await admin.save();

    res.json({
      success: true,
      message: "✅ Admin created successfully!",
      credentials: {
        username: "admin",
        email: "admin@example.com",
        password: "admin123",
        note: "⚠️ Change password after first login!"
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

    // Create admin
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash("admin123", salt);

    const admin = new User({
      full_name: "System Administrator",
      email: "admin@example.com",
      username: "admin",
      password: hashedPassword,
      role: "admin",
      isActive: true,
    });

    await admin.save();

    res.json({
      success: true,
      message: "Admin created successfully!",
      credentials: {
        username: "admin",
        email: "admin@example.com",
        password: "admin123",
        note: "Change password after first login!",
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Server Error",
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════╗
║   🚀 SERVER RUNNING                   ║
║   📍 Port: ${PORT}                       ║
║   🌍 Environment: ${process.env.NODE_ENV || "development"}      ║
║   📡 API: http://localhost:${PORT}      ║
╚═══════════════════════════════════════╝
  `);
});
