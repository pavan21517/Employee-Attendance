import LeaveRequest from '../models/LeaveRequest.js';
import User from '../models/User.js';

// @desc    Apply for a leave
// @route   POST /api/leaves
// @access  Private (Employee)
export const applyLeave = async (req, res) => {
  const { leaveType, startDate, endDate, reason } = req.body;

  try {
    // 1. Validate fields
    if (!leaveType || !startDate || !endDate || !reason) {
      res.status(400);
      return res.json({ message: 'All fields are required' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    // 2. Validate dates sequence
    if (start > end) {
      res.status(400);
      return res.json({ message: 'Start date cannot be after end date' });
    }

    // 3. Prevent overlap with existing Approved or Pending leaves
    const overlappingLeave = await LeaveRequest.findOne({
      createdBy: req.user._id,
      status: { $in: ['Pending', 'Approved'] },
      startDate: { $lte: end },
      endDate: { $gte: start },
    });

    if (overlappingLeave) {
      res.status(400);
      return res.json({ 
        message: `Leave request overlaps with an existing ${overlappingLeave.status.toLowerCase()} leave request (${overlappingLeave.startDate.toISOString().split('T')[0]} to ${overlappingLeave.endDate.toISOString().split('T')[0]})` 
      });
    }

    // 4. Create request
    const leave = await LeaveRequest.create({
      createdBy: req.user._id,
      leaveType,
      startDate: start,
      endDate: end,
      reason,
    });

    res.status(201).json({
      message: 'Leave applied successfully',
      leave,
    });
  } catch (error) {
    console.error('Apply Leave Error:', error);
    res.status(500).json({ message: error.message || 'Server error applying for leave' });
  }
};

// @desc    Get current employee's leaves
// @route   GET /api/leaves/my-leaves
// @access  Private (Employee)
export const getMyLeaves = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const total = await LeaveRequest.countDocuments({ createdBy: req.user._id });
    const records = await LeaveRequest.find({ createdBy: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      records,
      page,
      pages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    console.error('Fetch My Leaves Error:', error);
    res.status(500).json({ message: error.message || 'Server error fetching leaves history' });
  }
};

// @desc    Update a pending leave request
// @route   PUT /api/leaves/:id
// @access  Private (Employee)
export const updateLeave = async (req, res) => {
  const { leaveType, startDate, endDate, reason } = req.body;

  try {
    const leave = await LeaveRequest.findById(req.params.id);

    if (!leave) {
      res.status(404);
      return res.json({ message: 'Leave request not found' });
    }

    // Check ownership
    if (leave.createdBy.toString() !== req.user._id.toString()) {
      res.status(401);
      return res.json({ message: 'Not authorized to modify this leave request' });
    }

    // Check status is still Pending
    if (leave.status !== 'Pending') {
      res.status(400);
      return res.json({ message: 'Only pending leave requests can be updated' });
    }

    const start = new Date(startDate || leave.startDate);
    const end = new Date(endDate || leave.endDate);

    if (start > end) {
      res.status(400);
      return res.json({ message: 'Start date cannot be after end date' });
    }

    // Overlap prevention (exclude the current leave request from comparison)
    const overlappingLeave = await LeaveRequest.findOne({
      _id: { $ne: leave._id },
      createdBy: req.user._id,
      status: { $in: ['Pending', 'Approved'] },
      startDate: { $lte: end },
      endDate: { $gte: start },
    });

    if (overlappingLeave) {
      res.status(400);
      return res.json({ 
        message: `Leave request overlaps with an existing ${overlappingLeave.status.toLowerCase()} leave request` 
      });
    }

    leave.leaveType = leaveType || leave.leaveType;
    leave.startDate = start;
    leave.endDate = end;
    leave.reason = reason || leave.reason;

    await leave.save();

    res.json({
      message: 'Leave request updated successfully',
      leave,
    });
  } catch (error) {
    console.error('Update Leave Error:', error);
    res.status(500).json({ message: error.message || 'Server error updating leave request' });
  }
};

// @desc    Delete/Cancel a pending leave request
// @route   DELETE /api/leaves/:id
// @access  Private (Employee)
export const deleteLeave = async (req, res) => {
  try {
    const leave = await LeaveRequest.findById(req.params.id);

    if (!leave) {
      res.status(404);
      return res.json({ message: 'Leave request not found' });
    }

    // Check ownership
    if (leave.createdBy.toString() !== req.user._id.toString()) {
      res.status(401);
      return res.json({ message: 'Not authorized to delete this leave request' });
    }

    // Check status is still Pending
    if (leave.status !== 'Pending') {
      res.status(400);
      return res.json({ message: 'Only pending leave requests can be deleted' });
    }

    await leave.deleteOne();

    res.json({ message: 'Leave request cancelled successfully' });
  } catch (error) {
    console.error('Delete Leave Error:', error);
    res.status(500).json({ message: error.message || 'Server error deleting leave request' });
  }
};

// @desc    Get all leave requests (Admin)
// @route   GET /api/leaves/admin/all
// @access  Private (Admin)
export const getAllLeavesAdmin = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { status, search } = req.query;
    const query = {};

    if (status) {
      query.status = status;
    }

    if (search) {
      const matchedUsers = await User.find({
        name: { $regex: search, $options: 'i' },
      }).select('_id');

      const userIds = matchedUsers.map(user => user._id);
      query.createdBy = { $in: userIds };
    }

    const total = await LeaveRequest.countDocuments(query);
    const records = await LeaveRequest.find(query)
      .populate('createdBy', 'name email employeeId department designation')
      .populate('actionBy', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      records,
      page,
      pages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    console.error('Fetch All Leaves Admin Error:', error);
    res.status(500).json({ message: error.message || 'Server error fetching all leave requests' });
  }
};

// @desc    Approve or Reject a leave request (Admin)
// @route   PATCH /api/leaves/admin/:id/approve
// @access  Private (Admin)
export const approveRejectLeave = async (req, res) => {
  const { status, adminRemarks } = req.body;

  try {
    if (!status || !['Approved', 'Rejected'].includes(status)) {
      res.status(400);
      return res.json({ message: 'Please provide status as either Approved or Rejected' });
    }

    const leave = await LeaveRequest.findById(req.params.id);

    if (!leave) {
      res.status(404);
      return res.json({ message: 'Leave request not found' });
    }

    if (leave.status !== 'Pending') {
      res.status(400);
      return res.json({ message: 'Leave request has already been processed' });
    }

    leave.status = status;
    leave.adminRemarks = adminRemarks || '';
    leave.actionBy = req.user._id;
    leave.actionDate = new Date();

    await leave.save();

    res.json({
      message: `Leave request has been ${status.toLowerCase()} successfully`,
      leave,
    });
  } catch (error) {
    console.error('Process Leave Error:', error);
    res.status(500).json({ message: error.message || 'Server error processing leave request' });
  }
};
