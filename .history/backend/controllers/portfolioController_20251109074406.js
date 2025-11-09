const Portfolio = require("../models/Portfolio");

// @desc    Get all portfolios (Admin can see all, users see only their own)
// @route   GET /api/portfolios
// @access  Private
exports.getPortfolios = async (req, res) => {
  try {
    let query = {};

    // If not admin, only show user's own portfolios
    if (req.user.role !== "admin") {
      query.user = req.user.id;
    }

    const portfolios = await Portfolio.find(query)
      .populate("user", "full_name email username")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: portfolios.length,
      data: portfolios,
    });
  } catch (error) {
    console.error("Get portfolios error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching portfolios",
    });
  }
};

// @desc    Get single portfolio
// @route   GET /api/portfolios/:id
// @access  Private
exports.getPortfolio = async (req, res) => {
  try {
    const portfolio = await Portfolio.findById(req.params.id).populate(
      "user",
      "full_name email username"
    );

    if (!portfolio) {
      return res.status(404).json({
        success: false,
        message: "Portfolio not found",
      });
    }

    // Check ownership (unless admin)
    if (
      portfolio.user._id.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to access this portfolio",
      });
    }

    res.status(200).json({
      success: true,
      data: portfolio,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching portfolio",
    });
  }
};

// @desc    Create new portfolio
// @route   POST /api/portfolios
// @access  Private
exports.createPortfolio = async (req, res) => {
  try {
    // Add user to req.body
    req.body.user = req.user.id;

    const portfolio = await Portfolio.create(req.body);

    res.status(201).json({
      success: true,
      message: "Portfolio created successfully",
      data: portfolio,
    });
  } catch (error) {
    console.error("Create portfolio error:", error);
    res.status(400).json({
      success: false,
      message: error.message || "Error creating portfolio",
    });
  }
};

// @desc    Update portfolio
// @route   PUT /api/portfolios/:id
// @access  Private
exports.updatePortfolio = async (req, res) => {
  try {
    let portfolio = await Portfolio.findById(req.params.id);

    if (!portfolio) {
      return res.status(404).json({
        success: false,
        message: "Portfolio not found",
      });
    }

    // Check ownership (unless admin)
    if (
      portfolio.user.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this portfolio",
      });
    }

    portfolio = await Portfolio.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: "Portfolio updated successfully",
      data: portfolio,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Error updating portfolio",
    });
  }
};

// @desc    Delete portfolio
// @route   DELETE /api/portfolios/:id
// @access  Private
exports.deletePortfolio = async (req, res) => {
  try {
    const portfolio = await Portfolio.findById(req.params.id);

    if (!portfolio) {
      return res.status(404).json({
        success: false,
        message: "Portfolio not found",
      });
    }

    // Check ownership (unless admin)
    if (
      portfolio.user.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this portfolio",
      });
    }

    await Portfolio.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Portfolio deleted successfully",
      data: {},
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error deleting portfolio",
    });
  }
};

// @desc    Get all users (Admin only)
// @route   GET /api/portfolios/admin/users
// @access  Private/Admin
exports.getAllUsers = async (req, res) => {
  try {
    const User = require("../models/User");

    const users = await User.find().select("-password").sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching users",
    });
  }
};

// @desc    Delete user (Admin only)
// @route   DELETE /api/portfolios/admin/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res) => {
  try {
    const User = require("../models/User");

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Prevent admin from deleting themselves
    if (user._id.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete your own account",
      });
    }

    // Delete all portfolios of the user
    await Portfolio.deleteMany({ user: req.params.id });

    // Delete the user
    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "User and associated portfolios deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error deleting user",
    });
  }
};

// @desc    Update user (Admin only)
// @route   PUT /api/portfolios/admin/users/:id
// @access  Private/Admin
exports.updateUser = async (req, res) => {
  try {
    const User = require("../models/User");

    const { full_name, email, role, isActive } = req.body;

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Update fields
    if (full_name) user.full_name = full_name;
    if (email) user.email = email;
    if (role) user.role = role;
    if (typeof isActive !== "undefined") user.isActive = isActive;

    await user.save();

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: user,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Error updating user",
    });
  }
};
