import User from '../models/User.js';
import Attendance from '../models/Attendance.js';
import LeaveRequest from '../models/LeaveRequest.js';

const DEPARTMENTS = [
  'Sales','HR','Finance','Marketing','IT',
  'Operations','Customer Support','Administration','Procurement','Quality Assurance',
];

// Helper to get local date string YYYY-MM-DD
const getLocalDateString = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// @desc   Employee dashboard stats
// @route  GET /api/dashboard/employee/stats
// @access Private (Employee)
export const getEmployeeDashboardStats = async (req, res) => {
  try {
    const userId = req.user._id;

    const [totalPresent, totalLate, totalHalfDay, totalAbsent,
      leavesPending, leavesApproved, leavesRejected,
      recentAttendance, recentLeaves, todayAttendance] = await Promise.all([
      Attendance.countDocuments({ employeeId: userId, status: 'Present' }),
      Attendance.countDocuments({ employeeId: userId, status: 'Late' }),
      Attendance.countDocuments({ employeeId: userId, status: 'Half Day' }),
      Attendance.countDocuments({ employeeId: userId, status: 'Absent' }),
      LeaveRequest.countDocuments({ createdBy: userId, status: 'Pending' }),
      LeaveRequest.countDocuments({ createdBy: userId, status: 'Approved' }),
      LeaveRequest.countDocuments({ createdBy: userId, status: 'Rejected' }),
      Attendance.find({ employeeId: userId }).sort({ date: -1 }).limit(7),
      LeaveRequest.find({ createdBy: userId }).sort({ createdAt: -1 }).limit(5),
      Attendance.findOne({ employeeId: userId, date: getLocalDateString(new Date()) }),
    ]);

    res.json({
      attendanceStats: [
        { name: 'Present', value: totalPresent, color: '#10B981' },
        { name: 'Late', value: totalLate, color: '#F59E0B' },
        { name: 'Half Day', value: totalHalfDay, color: '#3B82F6' },
        { name: 'Absent', value: totalAbsent, color: '#EF4444' },
      ],
      leaveStats: [
        { name: 'Approved', value: leavesApproved, color: '#10B981' },
        { name: 'Pending', value: leavesPending, color: '#F59E0B' },
        { name: 'Rejected', value: leavesRejected, color: '#EF4444' },
      ],
      recentAttendance,
      recentLeaves,
      todayAttendance,
    });
  } catch (error) {
    console.error('Employee Stats Error:', error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

// @desc   Admin (dept admin) dashboard stats
// @route  GET /api/dashboard/admin/stats
// @access Private (Admin, SuperAdmin)
export const getAdminDashboardStats = async (req, res) => {
  try {
    const todayStr = getLocalDateString(new Date());
    const deptFilter = req.departmentFilter; // set by departmentGuard for admins, null for superadmin

    // Build user query
    const empQuery = { role: 'employee' };
    if (deptFilter) empQuery.department = deptFilter;

    const deptEmployees = await User.find(empQuery).select('_id');
    const empIds = deptEmployees.map(e => e._id);

    const [totalEmployees, presentToday, lateToday, halfDayToday,
      totalPendingLeaves, totalApprovedLeaves, totalRejectedLeaves] = await Promise.all([
      User.countDocuments(empQuery),
      Attendance.countDocuments({ employeeId: { $in: empIds }, date: todayStr, status: 'Present' }),
      Attendance.countDocuments({ employeeId: { $in: empIds }, date: todayStr, status: 'Late' }),
      Attendance.countDocuments({ employeeId: { $in: empIds }, date: todayStr, status: 'Half Day' }),
      LeaveRequest.countDocuments({ createdBy: { $in: empIds }, status: 'Pending' }),
      LeaveRequest.countDocuments({ createdBy: { $in: empIds }, status: 'Approved' }),
      LeaveRequest.countDocuments({ createdBy: { $in: empIds }, status: 'Rejected' }),
    ]);

    const checkedInToday = presentToday + lateToday + halfDayToday;
    const absentToday = Math.max(0, totalEmployees - checkedInToday);

    // Attendance Pie Data
    const attendancePieData = [
      { name: 'Present', value: presentToday, color: '#10B981' },
      { name: 'Late', value: lateToday, color: '#F59E0B' },
      { name: 'Half Day', value: halfDayToday, color: '#3B82F6' },
      { name: 'Absent', value: absentToday, color: '#EF4444' },
    ];

    // Leave Bar Data by type
    const leaveTypes = ['Casual Leave', 'Sick Leave', 'Earned Leave', 'Unpaid Leave'];
    const leaveBarData = await Promise.all(
      leaveTypes.map(async (type) => ({
        name: type,
        count: await LeaveRequest.countDocuments({ createdBy: { $in: empIds }, leaveType: type }),
      }))
    );

    // Department employee distribution (only for superadmin)
    let deptDistribution = [];
    if (!deptFilter) {
      deptDistribution = await Promise.all(
        DEPARTMENTS.map(async (dept) => ({
          name: dept,
          count: await User.countDocuments({ role: 'employee', department: dept }),
        }))
      );
    }

    // Monthly attendance trend (last 6 months)
    const monthlyTrend = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const yr = d.getFullYear();
      const mo = String(d.getMonth() + 1).padStart(2, '0');
      const monthStr = `${yr}-${mo}`;
      const [present, late, absent] = await Promise.all([
        Attendance.countDocuments({ employeeId: { $in: empIds }, date: { $regex: `^${monthStr}` }, status: 'Present' }),
        Attendance.countDocuments({ employeeId: { $in: empIds }, date: { $regex: `^${monthStr}` }, status: 'Late' }),
        Attendance.countDocuments({ employeeId: { $in: empIds }, date: { $regex: `^${monthStr}` }, status: { $in: ['Half Day', 'Absent'] } }),
      ]);
      monthlyTrend.push({
        month: d.toLocaleString('default', { month: 'short', year: '2-digit' }),
        present,
        late,
        absent,
      });
    }

    // Recent activity
    const leavePopulate = { path: 'createdBy', select: 'name email employeeId department designation' };
    const recentLeavesToApprove = await LeaveRequest.find({ createdBy: { $in: empIds }, status: 'Pending' })
      .populate(leavePopulate)
      .sort({ createdAt: -1 })
      .limit(5);

    const recentCheckIns = await Attendance.find({ employeeId: { $in: empIds }, date: todayStr })
      .populate('employeeId', 'name email employeeId department designation')
      .sort({ checkIn: -1 })
      .limit(5);

    res.json({
      cards: {
        totalEmployees,
        totalDepartments: deptFilter ? 1 : DEPARTMENTS.length,
        presentToday: checkedInToday,
        absentToday,
        lateToday,
        pendingLeaves: totalPendingLeaves,
        approvedLeaves: totalApprovedLeaves,
        rejectedLeaves: totalRejectedLeaves,
      },
      charts: {
        attendancePieData,
        leaveBarData,
        deptDistribution,
        monthlyTrend,
      },
      recentCheckIns,
      recentLeavesToApprove,
    });
  } catch (error) {
    console.error('Admin Stats Error:', error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
};
