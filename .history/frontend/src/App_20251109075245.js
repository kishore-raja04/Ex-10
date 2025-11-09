import React, { useState, useEffect } from "react";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Briefcase,
  CheckCircle,
  XCircle,
  LogOut,
  FileText,
  Plus,
  Edit,
  Trash2,
  Users,
  Settings,
  Shield,
  UserPlus,
  X,
  Save,
  Database,
  Activity,
} from "lucide-react";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";

const API_URL = "http://localhost:5000/api";

const CompletePortfolioApp = () => {
  // Auth States
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [authView, setAuthView] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authMessage, setAuthMessage] = useState({ type: "", text: "" });

  // Auth Form States
  const [loginForm, setLoginForm] = useState({
    identifier: "",
    password: "",
  });

  const [registerForm, setRegisterForm] = useState({
    fullName: "",
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
  });

  const [passwordStrength, setPasswordStrength] = useState({
    score: 0,
    feedback: [],
  });

  // Portfolio States
  const [dashboardView, setDashboardView] = useState("overview");
  const [portfolios, setPortfolios] = useState([]);
  const [allPortfolios, setAllPortfolios] = useState([]);
  const [portfolioForm, setPortfolioForm] = useState({
    title: "",
    summary: "",
    skills: "",
    experience: "",
    education: "",
    linkedin: "",
    github: "",
    phone: "",
  });
  const [editingPortfolio, setEditingPortfolio] = useState(null);
  const [portfolioLoading, setPortfolioLoading] = useState(false);
  const [portfolioMessage, setPortfolioMessage] = useState({
    type: "",
    text: "",
  });

  // Admin States
  const [allUsers, setAllUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [userForm, setUserForm] = useState({
    full_name: "",
    email: "",
    username: "",
    password: "",
    role: "user",
    isActive: true,
  });
  const [isAddingUser, setIsAddingUser] = useState(false);

  // Password Change States
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordChangeForm, setPasswordChangeForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);

  // Statistics
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPortfolios: 0,
    activeUsers: 0,
  });

  // Check authentication on mount
  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");
    if (token && user) {
      setIsAuthenticated(true);
      setCurrentUser(JSON.parse(user));
      fetchUserPortfolios();
    }
  }, []);

  // Password validation
  const validatePassword = (password) => {
    const feedback = [];
    let score = 0;

    if (password.length >= 8) score++;
    else feedback.push("At least 8 characters");

    if (/[A-Z]/.test(password)) score++;
    else feedback.push("One uppercase letter");

    if (/[a-z]/.test(password)) score++;
    else feedback.push("One lowercase letter");

    if (/\d/.test(password)) score++;
    else feedback.push("One number");

    if (/[@$!%*?&]/.test(password)) score++;
    else feedback.push("One special character");

    return { score, feedback };
  };

  const handleRegisterChange = (e) => {
    const { name, value } = e.target;

    if (name === "username") {
      const sanitized = value.replace(/[^a-zA-Z0-9_]/g, "");
      setRegisterForm((prev) => ({ ...prev, [name]: sanitized }));
    } else {
      setRegisterForm((prev) => ({ ...prev, [name]: value }));
    }

    if (name === "password") {
      setPasswordStrength(validatePassword(value));
    }
  };

  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setAuthMessage({ type: "", text: "" });

    if (
      !registerForm.fullName ||
      !registerForm.email ||
      !registerForm.username ||
      !registerForm.password
    ) {
      setAuthMessage({ type: "error", text: "All fields are required" });
      return;
    }

    if (registerForm.password !== registerForm.confirmPassword) {
      setAuthMessage({ type: "error", text: "Passwords do not match" });
      return;
    }

    if (passwordStrength.score < 5) {
      setAuthMessage({
        type: "error",
        text: "Password does not meet requirements",
      });
      return;
    }

    setAuthLoading(true);

    try {
      const response = await axios.post(`${API_URL}/auth/register`, {
        full_name: registerForm.fullName,
        email: registerForm.email,
        username: registerForm.username,
        password: registerForm.password,
        confirmPassword: registerForm.confirmPassword,
      });

      if (response.data.success) {
        setAuthMessage({
          type: "success",
          text: "Registration successful! Please login.",
        });
        setTimeout(() => {
          setAuthView("login");
          setRegisterForm({
            fullName: "",
            email: "",
            username: "",
            password: "",
            confirmPassword: "",
          });
          setAuthMessage({ type: "", text: "" });
        }, 2000);
      }
    } catch (error) {
      setAuthMessage({
        type: "error",
        text: error.response?.data?.message || "Registration failed",
      });
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthMessage({ type: "", text: "" });

    if (!loginForm.identifier || !loginForm.password) {
      setAuthMessage({ type: "error", text: "All fields are required" });
      return;
    }

    setAuthLoading(true);

    try {
      const response = await axios.post(`${API_URL}/auth/login`, {
        identifier: loginForm.identifier,
        password: loginForm.password,
      });

      if (response.data.success) {
        localStorage.setItem("token", response.data.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.data.user));
        setCurrentUser(response.data.data.user);
        setIsAuthenticated(true);
        setAuthMessage({ type: "success", text: "Login successful!" });
        fetchUserPortfolios();
      }
    } catch (error) {
      setAuthMessage({
        type: "error",
        text: error.response?.data?.message || "Login failed",
      });
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsAuthenticated(false);
    setCurrentUser(null);
    setPortfolios([]);
    setAllUsers([]);
    setAllPortfolios([]);
    setLoginForm({ identifier: "", password: "" });
    setAuthMessage({ type: "", text: "" });
    setDashboardView("overview");
  };

  const fetchUserPortfolios = async () => {
    setPortfolioLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_URL}/portfolios`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setPortfolios(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching portfolios:", error);
    } finally {
      setPortfolioLoading(false);
    }
  };

  // Admin: Fetch all users
  const fetchAllUsers = async () => {
    setUsersLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_URL}/portfolios/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setAllUsers(response.data.data);
        setStats((prev) => ({
          ...prev,
          totalUsers: response.data.data.length,
          activeUsers: response.data.data.filter((u) => u.isActive).length,
        }));
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      setPortfolioMessage({
        type: "error",
        text: "Failed to fetch users. Admin access required.",
      });
    } finally {
      setUsersLoading(false);
    }
  };

  // Admin: Fetch all portfolios
  const fetchAllPortfolios = async () => {
    setPortfolioLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_URL}/portfolios/admin/all`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setAllPortfolios(response.data.data);
        setStats((prev) => ({
          ...prev,
          totalPortfolios: response.data.data.length,
        }));
      }
    } catch (error) {
      console.error("Error fetching all portfolios:", error);
    } finally {
      setPortfolioLoading(false);
    }
  };

  // Admin: Delete user
  const handleDeleteUser = async (userId) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this user? This will also delete all their portfolios."
      )
    )
      return;

    setUsersLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.delete(
        `${API_URL}/portfolios/admin/users/${userId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        setPortfolioMessage({
          type: "success",
          text: "User deleted successfully!",
        });
        fetchAllUsers();
        fetchAllPortfolios();
      }
    } catch (error) {
      setPortfolioMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to delete user",
      });
    } finally {
      setUsersLoading(false);
      setTimeout(() => setPortfolioMessage({ type: "", text: "" }), 3000);
    }
  };

  // Admin: Add new user
  const handleAddUser = async (e) => {
    e.preventDefault();

    if (
      !userForm.full_name ||
      !userForm.email ||
      !userForm.username ||
      !userForm.password
    ) {
      setPortfolioMessage({ type: "error", text: "All fields are required" });
      setTimeout(() => setPortfolioMessage({ type: "", text: "" }), 3000);
      return;
    }

    setUsersLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${API_URL}/portfolios/admin/users`,
        userForm,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        setPortfolioMessage({
          type: "success",
          text: "User added successfully!",
        });
        setShowUserModal(false);
        setUserForm({
          full_name: "",
          email: "",
          username: "",
          password: "",
          role: "user",
          isActive: true,
        });
        fetchAllUsers();
      }
    } catch (error) {
      setPortfolioMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to add user",
      });
    } finally {
      setUsersLoading(false);
      setTimeout(() => setPortfolioMessage({ type: "", text: "" }), 3000);
    }
  };

  // Admin: Update user
  const handleUpdateUser = async (e) => {
    e.preventDefault();

    setUsersLoading(true);
    try {
      const token = localStorage.getItem("token");
      const updateData = {
        full_name: userForm.full_name,
        email: userForm.email,
        role: userForm.role,
        isActive: userForm.isActive,
      };

      // Only include password if it's provided
      if (userForm.password) {
        updateData.password = userForm.password;
      }

      const response = await axios.put(
        `${API_URL}/portfolios/admin/users/${editingUser._id}`,
        updateData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        setPortfolioMessage({
          type: "success",
          text: "User updated successfully!",
        });
        setShowUserModal(false);
        setEditingUser(null);
        setUserForm({
          full_name: "",
          email: "",
          username: "",
          password: "",
          role: "user",
          isActive: true,
        });
        fetchAllUsers();
      }
    } catch (error) {
      setPortfolioMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to update user",
      });
    } finally {
      setUsersLoading(false);
      setTimeout(() => setPortfolioMessage({ type: "", text: "" }), 3000);
    }
  };

  const handlePortfolioSubmit = async (e) => {
    e.preventDefault();

    if (!portfolioForm.title) {
      setPortfolioMessage({ type: "error", text: "Title is required" });
      setTimeout(() => setPortfolioMessage({ type: "", text: "" }), 3000);
      return;
    }

    setPortfolioLoading(true);

    try {
      const token = localStorage.getItem("token");
      let response;

      if (editingPortfolio) {
        response = await axios.put(
          `${API_URL}/portfolios/${editingPortfolio._id}`,
          portfolioForm,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } else {
        response = await axios.post(`${API_URL}/portfolios`, portfolioForm, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }

      if (response.data.success) {
        setPortfolioMessage({
          type: "success",
          text: editingPortfolio ? "Portfolio updated!" : "Portfolio created!",
        });
        clearPortfolioForm();
        fetchUserPortfolios();
        if (currentUser?.role === "admin") {
          fetchAllPortfolios();
        }
        setDashboardView("list");
      }
    } catch (error) {
      setPortfolioMessage({
        type: "error",
        text: error.response?.data?.message || "Operation failed",
      });
    } finally {
      setPortfolioLoading(false);
      setTimeout(() => setPortfolioMessage({ type: "", text: "" }), 3000);
    }
  };

  const handleDeletePortfolio = async (id) => {
    if (!window.confirm("Delete this portfolio?")) return;

    setPortfolioLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.delete(`${API_URL}/portfolios/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setPortfolioMessage({ type: "success", text: "Portfolio deleted!" });
        fetchUserPortfolios();
        if (currentUser?.role === "admin") {
          fetchAllPortfolios();
        }
      }
    } catch (error) {
      setPortfolioMessage({ type: "error", text: "Delete failed" });
    } finally {
      setPortfolioLoading(false);
      setTimeout(() => setPortfolioMessage({ type: "", text: "" }), 3000);
    }
  };

  const handleEditPortfolio = (portfolio) => {
    setEditingPortfolio(portfolio);
    setPortfolioForm({
      title: portfolio.title || "",
      summary: portfolio.summary || "",
      skills: portfolio.skills || "",
      experience: portfolio.experience || "",
      education: portfolio.education || "",
      linkedin: portfolio.linkedin || "",
      github: portfolio.github || "",
      phone: portfolio.phone || "",
    });
    setDashboardView("create");
  };

  const clearPortfolioForm = () => {
    setPortfolioForm({
      title: "",
      summary: "",
      skills: "",
      experience: "",
      education: "",
      linkedin: "",
      github: "",
      phone: "",
    });
    setEditingPortfolio(null);
  };

  const handlePortfolioFormChange = (e) => {
    const { name, value } = e.target;
    setPortfolioForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    if (
      !passwordChangeForm.currentPassword ||
      !passwordChangeForm.newPassword ||
      !passwordChangeForm.confirmPassword
    ) {
      setPortfolioMessage({ type: "error", text: "All fields are required" });
      setTimeout(() => setPortfolioMessage({ type: "", text: "" }), 3000);
      return;
    }

    if (passwordChangeForm.newPassword !== passwordChangeForm.confirmPassword) {
      setPortfolioMessage({
        type: "error",
        text: "New passwords do not match",
      });
      setTimeout(() => setPortfolioMessage({ type: "", text: "" }), 3000);
      return;
    }

    if (passwordChangeForm.newPassword.length < 8) {
      setPortfolioMessage({
        type: "error",
        text: "Password must be at least 8 characters",
      });
      setTimeout(() => setPortfolioMessage({ type: "", text: "" }), 3000);
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await axios.put(
        `${API_URL}/auth/change-password`,
        passwordChangeForm,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        setPortfolioMessage({
          type: "success",
          text: "Password changed successfully!",
        });
        setShowPasswordModal(false);
        setPasswordChangeForm({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      }
    } catch (error) {
      setPortfolioMessage({
        type: "error",
        text: error.response?.data?.message || "Password change failed",
      });
    } finally {
      setTimeout(() => setPortfolioMessage({ type: "", text: "" }), 3000);
    }
  };

  const getPasswordStrengthColor = () => {
    if (passwordStrength.score <= 2) return "bg-danger";
    if (passwordStrength.score === 3) return "bg-warning";
    if (passwordStrength.score === 4) return "bg-info";
    return "bg-success";
  };

  const getPasswordStrengthText = () => {
    if (passwordStrength.score <= 2) return "Weak";
    if (passwordStrength.score === 3) return "Fair";
    if (passwordStrength.score === 4) return "Good";
    return "Strong";
  };

  const openAddUserModal = () => {
    setIsAddingUser(true);
    setEditingUser(null);
    setUserForm({
      full_name: "",
      email: "",
      username: "",
      password: "",
      role: "user",
      isActive: true,
    });
    setShowUserModal(true);
  };

  const openEditUserModal = (user) => {
    setIsAddingUser(false);
    setEditingUser(user);
    setUserForm({
      full_name: user.full_name,
      email: user.email,
      username: user.username,
      password: "",
      role: user.role,
      isActive: user.isActive,
    });
    setShowUserModal(true);
  };

  // AUTH VIEW
  if (!isAuthenticated) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light p-3">
        <div
          className="card shadow-lg"
          style={{ maxWidth: "900px", width: "100%" }}
        >
          <div className="row g-0">
            <div
              className="col-md-5 bg-gradient text-white p-4 d-flex flex-column justify-content-center"
              style={{
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              }}
            >
              <div className="mb-4">
                <Briefcase size={64} className="mb-3" />
                <h1 className="h3 fw-bold mb-2">Portfolio Builder</h1>
                <p className="text-white-50">
                  Create stunning portfolios and professional resumes with
                  role-based access
                </p>
              </div>

              <div className="small">
                <div className="d-flex align-items-start mb-2">
                  <CheckCircle size={20} className="me-2 flex-shrink-0" />
                  <span>Professional templates</span>
                </div>
                <div className="d-flex align-items-start mb-2">
                  <CheckCircle size={20} className="me-2 flex-shrink-0" />
                  <span>Role-based access control</span>
                </div>
                <div className="d-flex align-items-start mb-2">
                  <CheckCircle size={20} className="me-2 flex-shrink-0" />
                  <span>Admin user management</span>
                </div>
                <div className="d-flex align-items-start">
                  <CheckCircle size={20} className="me-2 flex-shrink-0" />
                  <span>Secure authentication</span>
                </div>
              </div>
            </div>

            <div className="col-md-7 p-4">
              <div className="btn-group w-100 mb-4" role="group">
                <button
                  onClick={() => {
                    setAuthView("login");
                    setAuthMessage({ type: "", text: "" });
                  }}
                  className={`btn ${
                    authView === "login"
                      ? "btn-primary"
                      : "btn-outline-secondary"
                  }`}
                >
                  Login
                </button>
                <button
                  onClick={() => {
                    setAuthView("register");
                    setAuthMessage({ type: "", text: "" });
                  }}
                  className={`btn ${
                    authView === "register"
                      ? "btn-primary"
                      : "btn-outline-secondary"
                  }`}
                >
                  Register
                </button>
              </div>

              {authMessage.text && (
                <div
                  className={`alert alert-${
                    authMessage.type === "success" ? "success" : "danger"
                  } d-flex align-items-center`}
                >
                  {authMessage.type === "success" ? (
                    <CheckCircle size={20} className="me-2" />
                  ) : (
                    <XCircle size={20} className="me-2" />
                  )}
                  <span>{authMessage.text}</span>
                </div>
              )}

              {authView === "login" ? (
                <form onSubmit={handleLogin}>
                  <h2 className="h4 fw-bold text-dark mb-4">Welcome Back</h2>

                  <div className="mb-3">
                    <label className="form-label">Username or Email</label>
                    <div className="input-group">
                      <span className="input-group-text">
                        <User size={20} />
                      </span>
                      <input
                        type="text"
                        name="identifier"
                        value={loginForm.identifier}
                        onChange={handleLoginChange}
                        className="form-control"
                        placeholder="Enter username or email"
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Password</label>
                    <div className="input-group">
                      <span className="input-group-text">
                        <Lock size={20} />
                      </span>
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={loginForm.password}
                        onChange={handleLoginChange}
                        className="form-control"
                        placeholder="Enter password"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="btn btn-outline-secondary"
                      >
                        {showPassword ? (
                          <EyeOff size={20} />
                        ) : (
                          <Eye size={20} />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="btn btn-primary w-100"
                  >
                    {authLoading ? "Logging in..." : "Login"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegister}>
                  <h2 className="h4 fw-bold text-dark mb-4">Create Account</h2>

                  <div className="mb-3">
                    <label className="form-label">Full Name *</label>
                    <input
                      type="text"
                      name="fullName"
                      value={registerForm.fullName}
                      onChange={handleRegisterChange}
                      className="form-control"
                      placeholder="John Doe"
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Email *</label>
                    <input
                      type="email"
                      name="email"
                      value={registerForm.email}
                      onChange={handleRegisterChange}
                      className="form-control"
                      placeholder="john@example.com"
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">
                      Username (letters, numbers, underscores only) *
                    </label>
                    <input
                      type="text"
                      name="username"
                      value={registerForm.username}
                      onChange={handleRegisterChange}
                      className="form-control"
                      placeholder="johndoe"
                      pattern="[a-zA-Z0-9_]{3,20}"
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Password *</label>
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={registerForm.password}
                      onChange={handleRegisterChange}
                      className="form-control"
                      placeholder="Create strong password"
                      required
                    />

                    {registerForm.password && (
                      <div className="mt-2">
                        <div className="d-flex justify-content-between small mb-1">
                          <span>Password Strength:</span>
                          <span
                            className={`fw-bold text-${
                              passwordStrength.score <= 2
                                ? "danger"
                                : passwordStrength.score === 3
                                ? "warning"
                                : passwordStrength.score === 4
                                ? "info"
                                : "success"
                            }`}
                          >
                            {getPasswordStrengthText()}
                          </span>
                        </div>
                        <div className="progress" style={{ height: "8px" }}>
                          <div
                            className={`progress-bar ${getPasswordStrengthColor()}`}
                            style={{
                              width: `${(passwordStrength.score / 5) * 100}%`,
                            }}
                          />
                        </div>
                        {passwordStrength.feedback.length > 0 && (
                          <div className="small text-muted mt-1">
                            Required: {passwordStrength.feedback.join(", ")}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Confirm Password *</label>
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={registerForm.confirmPassword}
                      onChange={handleRegisterChange}
                      className="form-control"
                      placeholder="Confirm your password"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="btn btn-primary w-100"
                  >
                    {authLoading ? "Creating Account..." : "Create Account"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // DASHBOARD VIEW
  return (
    <div className="min-vh-100 bg-light">
      <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm">
        <div className="container-fluid">
          <div className="navbar-brand d-flex align-items-center">
            <Briefcase size={32} className="text-primary me-2" />
            <span className="fw-bold">Portfolio Builder</span>
          </div>
          <div className="d-flex align-items-center flex-wrap gap-2">
            <span className="badge bg-primary me-2">
              <Shield size={14} className="me-1" />
              {currentUser?.role === "admin" ? "Admin" : "User"}
            </span>
            <span className="text-muted d-none d-md-inline">
              Welcome, {currentUser?.full_name}
            </span>
            <button
              onClick={() => setShowPasswordModal(true)}
              className="btn btn-sm btn-outline-secondary"
            >
              <Settings size={16} className="me-1" />
              <span className="d-none d-md-inline">Change Password</span>
            </button>
            <button onClick={handleLogout} className="btn btn-sm btn-danger">
              <LogOut size={16} className="me-1" />
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="container-fluid mt-4 px-3">
        <div className="d-flex gap-2 mb-4 flex-wrap">
          <button
            onClick={() => setDashboardView("overview")}
            className={`btn ${
              dashboardView === "overview"
                ? "btn-primary"
                : "btn-outline-primary"
            }`}
          >
            <Activity size={16} className="me-1" />
            Overview
          </button>
          <button
            onClick={() => {
              setDashboardView("create");
              clearPortfolioForm();
            }}
            className={`btn ${
              dashboardView === "create" ? "btn-primary" : "btn-outline-primary"
            }`}
          >
            <Plus size={16} className="me-1" />
            Create Portfolio
          </button>
          <button
            onClick={() => {
              setDashboardView("list");
              fetchUserPortfolios();
            }}
            className={`btn ${
              dashboardView === "list" ? "btn-primary" : "btn-outline-primary"
            }`}
          >
            <FileText size={16} className="me-1" />
            My Portfolios ({portfolios.length})
          </button>
          {currentUser?.role === "admin" && (
            <>
              <button
                onClick={() => {
                  setDashboardView("admin-operations");
                  fetchAllPortfolios();
                }}
                className={`btn ${
                  dashboardView === "admin-operations"
                    ? "btn-primary"
                    : "btn-outline-primary"
                }`}
              >
                <Database size={16} className="me-1" />
                All Portfolios
              </button>
              <button
                onClick={() => {
                  setDashboardView("admin-users");
                  fetchAllUsers();
                }}
                className={`btn ${
                  dashboardView === "admin-users"
                    ? "btn-primary"
                    : "btn-outline-primary"
                }`}
              >
                <Users size={16} className="me-1" />
                User Management
              </button>
            </>
          )}
        </div>

        {portfolioMessage.text && (
          <div
            className={`alert alert-${
              portfolioMessage.type === "success" ? "success" : "danger"
            } alert-dismissible fade show`}
          >
            {portfolioMessage.text}
            <button
              type="button"
              className="btn-close"
              onClick={() => setPortfolioMessage({ type: "", text: "" })}
            ></button>
          </div>
        )}

        {/* OVERVIEW VIEW */}
        {dashboardView === "overview" && (
          <div className="card shadow-sm">
            <div className="card-body p-4">
              <div className="text-center mb-4">
                <div
                  className="bg-gradient rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                  style={{
                    width: "100px",
                    height: "100px",
                    background:
                      "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  }}
                >
                  <Briefcase size={48} className="text-white" />
                </div>
                <h2 className="fw-bold mb-2">Welcome to Your Dashboard!</h2>
                <p className="text-muted">
                  {currentUser?.role === "admin"
                    ? "Manage users and portfolios with full administrative access"
                    : "Start building your professional portfolio and resume"}
                </p>
              </div>

              <div className="row g-3 mb-4">
                {currentUser?.role === "admin" ? (
                  <>
                    <div className="col-md-3">
                      <div className="card border-primary h-100">
                        <div className="card-body text-center">
                          <Users size={32} className="text-primary mb-2" />
                          <h3 className="h4 fw-bold text-primary">
                            {stats.totalUsers}
                          </h3>
                          <p className="text-muted mb-0 small">Total Users</p>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-3">
                      <div className="card border-success h-100">
                        <div className="card-body text-center">
                          <CheckCircle
                            size={32}
                            className="text-success mb-2"
                          />
                          <h3 className="h4 fw-bold text-success">
                            {stats.activeUsers}
                          </h3>
                          <p className="text-muted mb-0 small">Active Users</p>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-3">
                      <div className="card border-info h-100">
                        <div className="card-body text-center">
                          <FileText size={32} className="text-info mb-2" />
                          <h3 className="h4 fw-bold text-info">
                            {stats.totalPortfolios}
                          </h3>
                          <p className="text-muted mb-0 small">
                            Total Portfolios
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-3">
                      <div className="card border-warning h-100">
                        <div className="card-body text-center">
                          <Briefcase size={32} className="text-warning mb-2" />
                          <h3 className="h4 fw-bold text-warning">
                            {portfolios.length}
                          </h3>
                          <p className="text-muted mb-0 small">My Portfolios</p>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="col-md-12">
                    <div className="card border-primary">
                      <div className="card-body text-center">
                        <FileText size={48} className="text-primary mb-3" />
                        <h3 className="h4 fw-bold text-primary">
                          {portfolios.length}
                        </h3>
                        <p className="text-muted mb-0">Your Portfolios</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="row g-3">
                <div className="col-md-4">
                  <div className="card border-primary h-100">
                    <div className="card-body">
                      <h5 className="card-title text-primary">
                        <Plus size={20} className="me-1" />
                        Create Portfolio
                      </h5>
                      <p className="card-text">
                        Build your professional resume with all your details
                      </p>
                      <button
                        onClick={() => setDashboardView("create")}
                        className="btn btn-primary w-100"
                      >
                        Get Started
                      </button>
                    </div>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="card border-info h-100">
                    <div className="card-body">
                      <h5 className="card-title text-info">
                        <FileText size={20} className="me-1" />
                        View Portfolios
                      </h5>
                      <p className="card-text">
                        Access and manage all your created portfolios
                      </p>
                      <button
                        onClick={() => setDashboardView("list")}
                        className="btn btn-info w-100"
                      >
                        View All
                      </button>
                    </div>
                  </div>
                </div>
                {currentUser?.role === "admin" && (
                  <div className="col-md-4">
                    <div className="card border-success h-100">
                      <div className="card-body">
                        <h5 className="card-title text-success">
                          <Users size={20} className="me-1" />
                          Admin Panel
                        </h5>
                        <p className="card-text">
                          Manage users and view all system portfolios
                        </p>
                        <button
                          onClick={() => {
                            setDashboardView("admin-users");
                            fetchAllUsers();
                          }}
                          className="btn btn-success w-100"
                        >
                          Access Panel
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Website Capabilities */}
              <div className="mt-4 p-4 bg-light rounded">
                <h4 className="fw-bold mb-3">
                  <Shield size={24} className="me-2" />
                  Website Capabilities
                </h4>
                <div className="row g-3">
                  <div className="col-md-6">
                    <h6 className="text-primary">
                      <CheckCircle size={18} className="me-1" />
                      Authentication Features
                    </h6>
                    <ul className="small">
                      <li>Secure user registration with validation</li>
                      <li>Email and username-based login</li>
                      <li>Password strength verification</li>
                      <li>Change password functionality</li>
                    </ul>
                  </div>
                  <div className="col-md-6">
                    <h6 className="text-primary">
                      <CheckCircle size={18} className="me-1" />
                      Portfolio Management
                    </h6>
                    <ul className="small">
                      <li>Create professional portfolios</li>
                      <li>Edit and update existing portfolios</li>
                      <li>Delete portfolios with confirmation</li>
                      <li>View all your portfolios in one place</li>
                    </ul>
                  </div>
                  {currentUser?.role === "admin" && (
                    <>
                      <div className="col-md-6">
                        <h6 className="text-success">
                          <CheckCircle size={18} className="me-1" />
                          Admin: User Management
                        </h6>
                        <ul className="small">
                          <li>View all registered users</li>
                          <li>Add new users to the system</li>
                          <li>Update user details and roles</li>
                          <li>Delete users and their data</li>
                          <li>Toggle user active/inactive status</li>
                        </ul>
                      </div>
                      <div className="col-md-6">
                        <h6 className="text-success">
                          <CheckCircle size={18} className="me-1" />
                          Admin: Portfolio Operations
                        </h6>
                        <ul className="small">
                          <li>View all portfolios in the system</li>
                          <li>Edit any user's portfolio</li>
                          <li>Delete any portfolio</li>
                          <li>Monitor portfolio statistics</li>
                        </ul>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CREATE/EDIT PORTFOLIO VIEW */}
        {dashboardView === "create" && (
          <div className="card shadow-sm">
            <div className="card-body p-4">
              <h2 className="h4 fw-bold mb-4">
                {editingPortfolio ? (
                  <>
                    <Edit size={24} className="me-2" />
                    Edit Portfolio
                  </>
                ) : (
                  <>
                    <Plus size={24} className="me-2" />
                    Create New Portfolio
                  </>
                )}
              </h2>

              <form onSubmit={handlePortfolioSubmit}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">
                      Professional Title <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      name="title"
                      value={portfolioForm.title}
                      onChange={handlePortfolioFormChange}
                      className="form-control"
                      placeholder="e.g., Full Stack Developer"
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={portfolioForm.phone}
                      onChange={handlePortfolioFormChange}
                      className="form-control"
                      placeholder="+1 234 567 8900"
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-semibold">
                      Professional Summary
                    </label>
                    <textarea
                      name="summary"
                      value={portfolioForm.summary}
                      onChange={handlePortfolioFormChange}
                      rows="4"
                      className="form-control"
                      placeholder="Write a brief summary about yourself..."
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-semibold">
                      Skills & Technologies
                    </label>
                    <textarea
                      name="skills"
                      value={portfolioForm.skills}
                      onChange={handlePortfolioFormChange}
                      rows="3"
                      className="form-control"
                      placeholder="JavaScript, React, Node.js, MongoDB..."
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-semibold">
                      Work Experience
                    </label>
                    <textarea
                      name="experience"
                      value={portfolioForm.experience}
                      onChange={handlePortfolioFormChange}
                      rows="5"
                      className="form-control"
                      placeholder="List your work experience..."
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-semibold">Education</label>
                    <textarea
                      name="education"
                      value={portfolioForm.education}
                      onChange={handlePortfolioFormChange}
                      rows="4"
                      className="form-control"
                      placeholder="List your educational qualifications..."
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">
                      LinkedIn Profile
                    </label>
                    <input
                      type="url"
                      name="linkedin"
                      value={portfolioForm.linkedin}
                      onChange={handlePortfolioFormChange}
                      className="form-control"
                      placeholder="https://linkedin.com/in/yourprofile"
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">
                      GitHub Profile
                    </label>
                    <input
                      type="url"
                      name="github"
                      value={portfolioForm.github}
                      onChange={handlePortfolioFormChange}
                      className="form-control"
                      placeholder="https://github.com/yourusername"
                    />
                  </div>
                </div>

                <div className="d-flex gap-2 mt-4">
                  <button
                    type="submit"
                    disabled={portfolioLoading}
                    className="btn btn-primary"
                  >
                    <Save size={16} className="me-1" />
                    {portfolioLoading
                      ? "Saving..."
                      : editingPortfolio
                      ? "Update Portfolio"
                      : "Create Portfolio"}
                  </button>
                  <button
                    type="button"
                    onClick={clearPortfolioForm}
                    className="btn btn-secondary"
                  >
                    Clear Form
                  </button>
                  <button
                    type="button"
                    onClick={() => setDashboardView("list")}
                    className="btn btn-outline-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MY PORTFOLIOS LIST VIEW */}
        {dashboardView === "list" && (
          <div className="card shadow-sm">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="h4 fw-bold mb-0">
                  <FileText size={24} className="me-2" />
                  My Portfolios
                </h2>
                <button
                  onClick={fetchUserPortfolios}
                  disabled={portfolioLoading}
                  className="btn btn-outline-primary btn-sm"
                >
                  {portfolioLoading ? "Loading..." : "Refresh"}
                </button>
              </div>

              {portfolios.length === 0 ? (
                <div className="text-center py-5">
                  <FileText size={64} className="text-muted mb-3" />
                  <h3 className="h5 text-muted mb-2">No Portfolios Yet</h3>
                  <p className="text-muted mb-4">
                    Create your first portfolio to get started
                  </p>
                  <button
                    onClick={() => setDashboardView("create")}
                    className="btn btn-primary"
                  >
                    <Plus size={16} className="me-1" />
                    Create Portfolio
                  </button>
                </div>
              ) : (
                <div className="row g-3">
                  {portfolios.map((portfolio) => (
                    <div key={portfolio._id} className="col-md-6 col-lg-4">
                      <div className="card h-100 border-2">
                        <div className="card-body">
                          <div className="d-flex align-items-start justify-content-between mb-3">
                            <div className="flex-grow-1">
                              <h5 className="card-title fw-bold mb-1">
                                {portfolio.title}
                              </h5>
                              <p className="small text-muted mb-0">
                                Created:{" "}
                                {new Date(
                                  portfolio.createdAt
                                ).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="bg-primary bg-opacity-10 rounded p-2">
                              <FileText size={24} className="text-primary" />
                            </div>
                          </div>

                          {portfolio.summary && (
                            <p
                              className="card-text small text-muted mb-3"
                              style={{
                                display: "-webkit-box",
                                WebkitLineClamp: 3,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden",
                              }}
                            >
                              {portfolio.summary}
                            </p>
                          )}

                          {portfolio.skills && (
                            <div className="mb-3">
                              <span className="badge bg-primary bg-opacity-10 text-primary">
                                {portfolio.skills.substring(0, 40)}...
                              </span>
                            </div>
                          )}

                          <div className="d-flex gap-2">
                            <button
                              onClick={() => handleEditPortfolio(portfolio)}
                              className="btn btn-sm btn-outline-primary flex-grow-1"
                            >
                              <Edit size={14} className="me-1" />
                              Edit
                            </button>
                            <button
                              onClick={() =>
                                handleDeletePortfolio(portfolio._id)
                              }
                              disabled={portfolioLoading}
                              className="btn btn-sm btn-outline-danger flex-grow-1"
                            >
                              <Trash2 size={14} className="me-1" />
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ADMIN: ALL PORTFOLIOS (CONSOLIDATED OPERATIONS) */}
        {dashboardView === "admin-operations" &&
          currentUser?.role === "admin" && (
            <div className="card shadow-sm">
              <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h2 className="h4 fw-bold mb-0">
                    <Database size={24} className="me-2" />
                    All Portfolios - Consolidated Operations
                  </h2>
                  <button
                    onClick={fetchAllPortfolios}
                    disabled={portfolioLoading}
                    className="btn btn-outline-primary btn-sm"
                  >
                    {portfolioLoading ? "Loading..." : "Refresh"}
                  </button>
                </div>

                {portfolioLoading ? (
                  <div className="text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                  </div>
                ) : allPortfolios.length === 0 ? (
                  <div className="text-center py-5">
                    <Database size={64} className="text-muted mb-3" />
                    <h3 className="h5 text-muted mb-2">
                      No Portfolios in System
                    </h3>
                    <p className="text-muted">
                      No portfolios have been created yet
                    </p>
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover">
                      <thead className="table-light">
                        <tr>
                          <th>Title</th>
                          <th>Owner</th>
                          <th>Skills</th>
                          <th>Created</th>
                          <th className="text-end">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {allPortfolios.map((portfolio) => (
                          <tr key={portfolio._id}>
                            <td className="fw-semibold">{portfolio.title}</td>
                            <td>
                              <div className="d-flex align-items-center">
                                <User size={16} className="me-1 text-muted" />
                                {portfolio.user?.full_name || "Unknown"}
                              </div>
                            </td>
                            <td>
                              <span className="badge bg-info bg-opacity-10 text-info">
                                {portfolio.skills
                                  ? portfolio.skills.substring(0, 30) + "..."
                                  : "N/A"}
                              </span>
                            </td>
                            <td className="small text-muted">
                              {new Date(
                                portfolio.createdAt
                              ).toLocaleDateString()}
                            </td>
                            <td>
                              <div className="d-flex gap-1 justify-content-end">
                                <button
                                  onClick={() => handleEditPortfolio(portfolio)}
                                  className="btn btn-sm btn-outline-primary"
                                  title="Edit"
                                >
                                  <Edit size={14} />
                                </button>
                                <button
                                  onClick={() =>
                                    handleDeletePortfolio(portfolio._id)
                                  }
                                  disabled={portfolioLoading}
                                  className="btn btn-sm btn-outline-danger"
                                  title="Delete"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

        {/* ADMIN: USER MANAGEMENT */}
        {dashboardView === "admin-users" && currentUser?.role === "admin" && (
          <div className="card shadow-sm">
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="h4 fw-bold mb-0">
                  <Users size={24} className="me-2" />
                  User Management
                </h2>
                <div className="d-flex gap-2">
                  <button
                    onClick={openAddUserModal}
                    className="btn btn-success btn-sm"
                  >
                    <UserPlus size={16} className="me-1" />
                    Add New User
                  </button>
                  <button
                    onClick={fetchAllUsers}
                    disabled={usersLoading}
                    className="btn btn-outline-primary btn-sm"
                  >
                    {usersLoading ? "Loading..." : "Refresh"}
                  </button>
                </div>
              </div>

              {usersLoading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                </div>
              ) : allUsers.length === 0 ? (
                <div className="text-center py-5">
                  <Users size={64} className="text-muted mb-3" />
                  <h3 className="h5 text-muted mb-2">No Users Found</h3>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead className="table-light">
                      <tr>
                        <th>Name</th>
                        <th>Username</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Registered</th>
                        <th className="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allUsers.map((user) => (
                        <tr key={user._id}>
                          <td className="fw-semibold">{user.full_name}</td>
                          <td>
                            <code className="small">{user.username}</code>
                          </td>
                          <td className="small">{user.email}</td>
                          <td>
                            <span
                              className={`badge ${
                                user.role === "admin"
                                  ? "bg-danger"
                                  : "bg-primary"
                              }`}
                            >
                              {user.role}
                            </span>
                          </td>
                          <td>
                            <span
                              className={`badge ${
                                user.isActive ? "bg-success" : "bg-secondary"
                              }`}
                            >
                              {user.isActive ? "Active" : "Inactive"}
                            </span>
                          </td>
                          <td className="small text-muted">
                            {new Date(user.createdAt).toLocaleDateString()}
                          </td>
                          <td>
                            <div className="d-flex gap-1 justify-content-end">
                              <button
                                onClick={() => openEditUserModal(user)}
                                className="btn btn-sm btn-outline-primary"
                                title="Edit User"
                              >
                                <Edit size={14} />
                              </button>
                              <button
                                onClick={() => handleDeleteUser(user._id)}
                                disabled={
                                  user._id === currentUser._id || usersLoading
                                }
                                className="btn btn-sm btn-outline-danger"
                                title={
                                  user._id === currentUser._id
                                    ? "Cannot delete yourself"
                                    : "Delete User"
                                }
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* PASSWORD CHANGE MODAL */}
      {showPasswordModal && (
        <div
          className="modal show d-block"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <Settings size={20} className="me-2" />
                  Change Password
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowPasswordModal(false)}
                ></button>
              </div>
              <form onSubmit={handlePasswordChange}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Current Password *</label>
                    <div className="input-group">
                      <input
                        type={showCurrentPassword ? "text" : "password"}
                        value={passwordChangeForm.currentPassword}
                        onChange={(e) =>
                          setPasswordChangeForm((prev) => ({
                            ...prev,
                            currentPassword: e.target.value,
                          }))
                        }
                        className="form-control"
                        required
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowCurrentPassword(!showCurrentPassword)
                        }
                        className="btn btn-outline-secondary"
                      >
                        {showCurrentPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">New Password *</label>
                    <div className="input-group">
                      <input
                        type={showNewPassword ? "text" : "password"}
                        value={passwordChangeForm.newPassword}
                        onChange={(e) =>
                          setPasswordChangeForm((prev) => ({
                            ...prev,
                            newPassword: e.target.value,
                          }))
                        }
                        className="form-control"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="btn btn-outline-secondary"
                      >
                        {showNewPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Confirm New Password *</label>
                    <div className="input-group">
                      <input
                        type={showConfirmNewPassword ? "text" : "password"}
                        value={passwordChangeForm.confirmPassword}
                        onChange={(e) =>
                          setPasswordChangeForm((prev) => ({
                            ...prev,
                            confirmPassword: e.target.value,
                          }))
                        }
                        className="form-control"
                        required
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmNewPassword(!showConfirmNewPassword)
                        }
                        className="btn btn-outline-secondary"
                      >
                        {showConfirmNewPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowPasswordModal(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    <Save size={16} className="me-1" />
                    Change Password
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* USER ADD/EDIT MODAL */}
      {showUserModal && (
        <div
          className="modal show d-block"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {isAddingUser ? (
                    <>
                      <UserPlus size={20} className="me-2" />
                      Add New User
                    </>
                  ) : (
                    <>
                      <Edit size={20} className="me-2" />
                      Edit User
                    </>
                  )}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => {
                    setShowUserModal(false);
                    setEditingUser(null);
                    setUserForm({
                      full_name: "",
                      email: "",
                      username: "",
                      password: "",
                      role: "user",
                      isActive: true,
                    });
                  }}
                ></button>
              </div>
              <form onSubmit={isAddingUser ? handleAddUser : handleUpdateUser}>
                <div className="modal-body">
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label">Full Name *</label>
                      <input
                        type="text"
                        value={userForm.full_name}
                        onChange={(e) =>
                          setUserForm((prev) => ({
                            ...prev,
                            full_name: e.target.value,
                          }))
                        }
                        className="form-control"
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Email *</label>
                      <input
                        type="email"
                        value={userForm.email}
                        onChange={(e) =>
                          setUserForm((prev) => ({
                            ...prev,
                            email: e.target.value,
                          }))
                        }
                        className="form-control"
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Username *</label>
                      <input
                        type="text"
                        value={userForm.username}
                        onChange={(e) =>
                          setUserForm((prev) => ({
                            ...prev,
                            username: e.target.value.replace(
                              /[^a-zA-Z0-9_]/g,
                              ""
                            ),
                          }))
                        }
                        className="form-control"
                        required
                        disabled={!isAddingUser}
                        pattern="[a-zA-Z0-9_]{3,20}"
                      />
                      {!isAddingUser && (
                        <small className="text-muted">
                          Username cannot be changed
                        </small>
                      )}
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">
                        Password {isAddingUser && "*"}
                        {!isAddingUser && (
                          <small className="text-muted">
                            {" "}
                            (leave blank to keep current)
                          </small>
                        )}
                      </label>
                      <input
                        type="password"
                        value={userForm.password}
                        onChange={(e) =>
                          setUserForm((prev) => ({
                            ...prev,
                            password: e.target.value,
                          }))
                        }
                        className="form-control"
                        required={isAddingUser}
                        minLength={8}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Role *</label>
                      <select
                        value={userForm.role}
                        onChange={(e) =>
                          setUserForm((prev) => ({
                            ...prev,
                            role: e.target.value,
                          }))
                        }
                        className="form-select"
                        required
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">Status *</label>
                      <select
                        value={userForm.isActive ? "true" : "false"}
                        onChange={(e) =>
                          setUserForm((prev) => ({
                            ...prev,
                            isActive: e.target.value === "true",
                          }))
                        }
                        className="form-select"
                        required
                      >
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setShowUserModal(false);
                      setEditingUser(null);
                      setUserForm({
                        full_name: "",
                        email: "",
                        username: "",
                        password: "",
                        role: "user",
                        isActive: true,
                      });
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={usersLoading}
                  >
                    <Save size={16} className="me-1" />
                    {usersLoading
                      ? "Saving..."
                      : isAddingUser
                      ? "Add User"
                      : "Update User"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompletePortfolioApp;
