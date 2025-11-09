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
