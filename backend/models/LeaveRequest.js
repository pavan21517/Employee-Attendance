import mongoose from 'mongoose';

const leaveRequestSchema = new mongoose.Schema(
  {
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    leaveType: {
      type: String,
      enum: ['Sick Leave', 'Casual Leave', 'Earned Leave', 'Maternity Leave', 'Paternity Leave', 'Unpaid Leave'],
      required: [true, 'Please select a leave type'],
    },
    startDate: {
      type: Date,
      required: [true, 'Please select a start date'],
    },
    endDate: {
      type: Date,
      required: [true, 'Please select an end date'],
    },
    reason: {
      type: String,
      required: [true, 'Please add a reason for the leave'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
    actionBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    actionDate: {
      type: Date,
    },
    adminRemarks: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const LeaveRequest = mongoose.model('LeaveRequest', leaveRequestSchema);

export default LeaveRequest;
