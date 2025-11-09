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
        addUser: "POST /api/portfolios/admin/users",
        deleteUser: "DELETE /api/portfolios/admin/users/:id",
        updateUser: "PUT /api/portfolios/admin/users/:id",
        getAllPortfolios: "GET /api/portfolios/admin/all",
      },
      debug: {
        createAdmin: "GET/POST /api/create-admin-now",
        resetAdmin: "GET/POST /api/reset-admin",
        listUsers: "GET /api/debug-users",
        testPassword: "POST /api/test-password (body: {username, password})",
      },
    },
  });
});

// DEBUG: List all users - REMOVE AFTER FIXING
app.get("/api/debug-users", async (req, res) => {
  try {
    const User = require("./models/User");
    const users = await User.find({}).select("-password");

    res.json({
      success: true,
      count: users.length,
      users: users.map((u) => ({
        id: u._id,
        username: u.username,
        email: u.email,
        role: u.role,
        isActive: u.isActive,
        createdAt: u.createdAt,
      })),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// DEBUG: Test password comparison - REMOVE AFTER FIXING
app.post("/api/test-password", async (req, res) => {
  try {
    const bcrypt = require("bcryptjs");
    const User = require("./models/User");
    const { username, password } = req.body;

    const user = await User.findOne({
      $or: [{ username: username }, { email: username }],
    });

    if (!user) {
      return res.json({
        success: false,
        message: "User not found",
        searched: username,
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    res.json({
      success: true,
      username: user.username,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      passwordMatch: isMatch,
      testedPassword: password,
      message: isMatch ? "✅ Password is correct!" : "❌ Password is wrong!",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Temporary admin creation route - REMOVE AFTER USE
app.all("/api/create-admin-now", async (req, res) => {
  try {
    const bcrypt = require("bcryptjs");
    const User = require("./models/User");

    // Check if admin exists
    const existingAdmin = await User.findOne({ username: "admin" });
    if (existingAdmin) {
      return res.json({
        success: false,
        message:
          "⚠️ Admin already exists! Use /api/reset-admin to reset password",
        existing: {
          username: existingAdmin.username,
          email: existingAdmin.email,
          role: existingAdmin.role,
          isActive: existingAdmin.isActive,
        },
        instructions:
          "Visit http://localhost:5000/api/reset-admin to reset password",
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
        role: "admin",
      },
      nextSteps: {
        step1: "Go to http://localhost:3000",
        step2: "Click 'Login'",
        step3: "Username: admin, Password: admin123",
        step4: "Test password first: http://localhost:5000/api/test-password",
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      error: error.toString(),
    });
  }
});

// Temporary route to reset admin password - REMOVE AFTER USE
app.all("/api/reset-admin", async (req, res) => {
  try {
    const User = require("./models/User");

    // Delete existing admin if exists
    await User.deleteOne({ username: "admin" });

    // Create new admin using User.create (this will trigger pre-save hooks)
    const admin = await User.create({
      full_name: "System Administrator",
      email: "admin@example.com",
      username: "admin",
      password: "admin123", // Will be hashed by pre-save hook
      role: "admin",
      isActive: true,
    });

    // Test password immediately
    const bcrypt = require("bcryptjs");
    const adminWithPassword = await User.findById(admin._id).select("+password");
    const testMatch = await adminWithPassword.comparePassword("admin123");

    res.json({
      success: true,
      message: "✅ Admin recreated successfully!",
      credentials: {
        username: "admin",
        password: "admin123"
      },
      verification: {
        passwordHashWorking: testMatch,
        userActive: admin.isActive,
        userRole: admin.role,
        userId: admin._id
      },
      nextStep: "Try logging in at http://localhost:3000"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      stack: error.stack
    });
  }
});

    // Reset password to admin123
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash("admin123", salt);

    admin.password = hashedPassword;
    admin.role = "admin";
    admin.isActive = true;
    await admin.save();

    // Test the password immediately
    const testMatch = await bcrypt.compare("admin123", admin.password);

    res.json({
      success: true,
      message: "✅ Admin password reset successfully!",
      credentials: {
        username: "admin",
        password: "admin123",
      },
      verification: {
        passwordHashWorking: testMatch,
        userActive: admin.isActive,
        userRole: admin.role,
      },
      nextStep: "Try logging in at http://localhost:3000",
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
║                                       ║
║   🔧 ADMIN TOOLS:                     ║
║   • Create: /api/create-admin-now     ║
║   • Reset:  /api/reset-admin          ║
║   • List:   /api/debug-users          ║
║                                       ║
╚═══════════════════════════════════════╝
  `);
});
