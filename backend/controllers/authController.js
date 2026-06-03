import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';

// @desc    Register a new employee (public self-registration)
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res) => {
  const { name, email, password, confirmPassword, employeeId, department, designation } = req.body;

  try {
    // Validation
    if (!name || !email || !password || !employeeId || !department) {
      res.status(400);
      return res.json({ message: 'Please provide name, email, password, employee ID, and department' });
    }

    if (name.trim().length < 3) {
      res.status(400);
      return res.json({ message: 'Name must be at least 3 characters long' });
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=])[A-Za-z\d@$!%*?&#^()_\-+=]{8,}$/;
    if (!passwordRegex.test(password)) {
      res.status(400);
      return res.json({
        message: 'Password must be at least 8 characters and contain uppercase, lowercase, number, and special character',
      });
    }

    if (confirmPassword && password !== confirmPassword) {
      res.status(400);
      return res.json({ message: 'Passwords do not match' });
    }

    const userExistsByEmail = await User.findOne({ email });
    if (userExistsByEmail) {
      res.status(400);
      return res.json({ message: 'User with this email already exists' });
    }

    const userExistsByEmpId = await User.findOne({ employeeId });
    if (userExistsByEmpId) {
      res.status(400);
      return res.json({ message: 'User with this Employee ID already exists' });
    }

    const user = await User.create({
      name: name.trim(),
      email,
      password,
      role: 'employee',
      employeeId: employeeId.trim(),
      department: department || 'General',
      designation: designation || 'Associate',
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        employeeId: user.employeeId,
        department: user.department,
        designation: user.designation,
        status: user.status,
        token: generateToken(user._id, user.role),
      });
    } else {
      res.status(400);
      res.json({ message: 'Invalid user data provided' });
    }
  } catch (error) {
    console.error('Registration Error:', error);
    res.status(500);
    res.json({ message: error.message || 'Server error during registration' });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      res.status(400);
      return res.json({ message: 'Please provide both email and password' });
    }

    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      if (user.status === 'Inactive') {
        res.status(403);
        return res.json({ message: 'Account is inactive. Please contact your administrator.' });
      }

      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        employeeId: user.employeeId,
        department: user.department,
        designation: user.designation,
        status: user.status,
        token: generateToken(user._id, user.role),
        message: `Welcome back, ${user.name}!`,
      });
    } else {
      res.status(401);
      res.json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500);
    res.json({ message: error.message || 'Server error during login' });
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (user) {
      res.json(user);
    } else {
      res.status(404);
      res.json({ message: 'User not found' });
    }
  } catch (error) {
    console.error('Profile Retrieval Error:', error);
    res.status(500);
    res.json({ message: error.message || 'Server error during profile retrieval' });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
export const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      return res.json({ message: 'User not found' });
    }

    const { name, phone, address, designation, password, confirmPassword } = req.body;

    if (name && name.trim().length < 3) {
      res.status(400);
      return res.json({ message: 'Name must be at least 3 characters long' });
    }

    if (password) {
      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=])[A-Za-z\d@$!%*?&#^()_\-+=]{8,}$/;
      if (!passwordRegex.test(password)) {
        res.status(400);
        return res.json({
          message: 'Password must be at least 8 characters and contain uppercase, lowercase, number, and special character',
        });
      }
      if (confirmPassword && password !== confirmPassword) {
        res.status(400);
        return res.json({ message: 'Passwords do not match' });
      }
      user.password = password;
    }

    user.name = name?.trim() || user.name;
    user.phone = phone || user.phone;
    user.address = address || user.address;
    user.designation = designation || user.designation;

    await user.save();

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      employeeId: user.employeeId,
      department: user.department,
      designation: user.designation,
      status: user.status,
      phone: user.phone,
      address: user.address,
      token: generateToken(user._id, user.role),
    });
  } catch (error) {
    console.error('Profile Update Error:', error);
    res.status(500);
    res.json({ message: error.message || 'Server error during profile update' });
  }
};
