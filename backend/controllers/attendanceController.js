import Attendance from '../models/Attendance.js';
import User from '../models/User.js';

// Helper to get local date string YYYY-MM-DD
const getLocalDateString = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// @desc    Mark Check-In for today
// @route   POST /api/attendance/check-in
// @access  Private (Employee)
export const checkIn = async (req, res) => {
  try {
    const now = new Date();
    const todayStr = getLocalDateString(now);

    // Check if attendance already exists for today
    const existingAttendance = await Attendance.findOne({
      employeeId: req.user._id,
      date: todayStr,
    });

    if (existingAttendance) {
      res.status(400);
      return res.json({ message: 'You have already checked in for today' });
    }

    // Determine status (Present vs Late)
    // Shift starts at 09:00 AM, buffer/grace period until 09:30 AM
    // Let's create a date object for 09:30 AM today
    const lateLimit = new Date(now);
    lateLimit.setHours(9, 30, 0, 0);

    let status = 'Present';
    if (now > lateLimit) {
      status = 'Late';
    }

    const attendance = await Attendance.create({
      employeeId: req.user._id,
      date: todayStr,
      checkIn: now,
      status,
    });

    res.status(201).json({
      message: 'Checked in successfully',
      attendance,
    });
  } catch (error) {
    console.error('Check-in Error:', error);
    res.status(500).json({ message: error.message || 'Server error during check-in' });
  }
};

// @desc    Mark Check-Out for today
// @route   POST /api/attendance/check-out
// @access  Private (Employee)
export const checkOut = async (req, res) => {
  try {
    const now = new Date();
    const todayStr = getLocalDateString(now);

    // Find today's check-in
    const attendance = await Attendance.findOne({
      employeeId: req.user._id,
      date: todayStr,
    });

    if (!attendance) {
      res.status(400);
      return res.json({ message: 'You must check in before checking out' });
    }

    if (attendance.checkOut) {
      res.status(400);
      return res.json({ message: 'You have already checked out for today' });
    }

    attendance.checkOut = now;

    // Calculate duration in hours
    const checkInTime = new Date(attendance.checkIn);
    const durationHours = (now - checkInTime) / (1000 * 60 * 60);

    // If worked less than 4 hours, it's a Half Day
    if (durationHours < 4) {
      attendance.status = 'Half Day';
    }

    await attendance.save();

    res.json({
      message: 'Checked out successfully',
      attendance,
      workHours: durationHours.toFixed(2),
    });
  } catch (error) {
    console.error('Check-out Error:', error);
    res.status(500).json({ message: error.message || 'Server error during check-out' });
  }
};

// @desc    Get today's attendance status
// @route   GET /api/attendance/today
// @access  Private (Employee)
export const getTodayAttendance = async (req, res) => {
  try {
    const todayStr = getLocalDateString(new Date());
    const attendance = await Attendance.findOne({
      employeeId: req.user._id,
      date: todayStr,
    });

    res.json({ attendance });
  } catch (error) {
    console.error('Fetch Today Attendance Error:', error);
    res.status(500).json({ message: error.message || 'Server error fetching today\'s attendance' });
  }
};

// @desc    Get current employee attendance history
// @route   GET /api/attendance/my-history
// @access  Private (Employee)
export const getMyAttendanceHistory = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const total = await Attendance.countDocuments({ employeeId: req.user._id });
    
    // Sort by latest check-ins first
    const records = await Attendance.find({ employeeId: req.user._id })
      .sort({ date: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      records,
      page,
      pages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    console.error('Fetch Employee Attendance History Error:', error);
    res.status(500).json({ message: error.message || 'Server error fetching attendance history' });
  }
};

// @desc    Get all attendance records (with filters)
// @route   GET /api/attendance/admin/all
// @access  Private (Admin)
export const getAllAttendance = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { status, date, search } = req.query;
    const query = {};

    if (status) {
      query.status = status;
    }

    if (date) {
      query.date = date; // Format: YYYY-MM-DD
    }

    // Handle search by employee name
    if (search) {
      const matchedUsers = await User.find({
        name: { $regex: search, $options: 'i' },
      }).select('_id');
      
      const userIds = matchedUsers.map(user => user._id);
      query.employeeId = { $in: userIds };
    }

    const total = await Attendance.countDocuments(query);
    const records = await Attendance.find(query)
      .populate('employeeId', 'name email employeeId department designation')
      .sort({ date: -1, checkIn: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      records,
      page,
      pages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    console.error('Fetch All Attendance Error:', error);
    res.status(500).json({ message: error.message || 'Server error fetching all attendance records' });
  }
};
