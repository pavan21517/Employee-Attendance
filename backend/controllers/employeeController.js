import User from '../models/User.js';
import Attendance from '../models/Attendance.js';
import LeaveRequest from '../models/LeaveRequest.js';

// @desc    Get all employees with pagination, search, and department filters
// @route   GET /api/employees
// @access  Private (Admin, SuperAdmin)
export const getEmployees = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const { department, search, status } = req.query;

    const query = { role: 'employee' };

    // Department admins can only see their dept
    if (req.departmentFilter) {
      query.department = req.departmentFilter;
    } else if (department) {
      query.department = department;
    }

    if (status) query.status = status;

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await User.countDocuments(query);
    const employees = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({ employees, page, pages: Math.ceil(total / limit), total });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error fetching employees' });
  }
};

// @desc    Get single employee
// @route   GET /api/employees/:id
// @access  Private (Admin, SuperAdmin)
export const getEmployeeById = async (req, res) => {
  try {
    const employee = await User.findById(req.params.id).select('-password');
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    // Dept admin can only view their own dept
    if (req.departmentFilter && employee.department !== req.departmentFilter) {
      return res.status(403).json({ message: 'Access denied: employee is not in your department' });
    }

    res.json(employee);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

// @desc    Add a new employee
// @route   POST /api/employees
// @access  Private (SuperAdmin)
export const createEmployee = async (req, res) => {
  const { name, email, password, employeeId, department, designation, role } = req.body;
  try {
    if (!name || !email || !password || !employeeId) {
      return res.status(400).json({ message: 'Name, email, password, and employee ID are required' });
    }

    const emailExists = await User.findOne({ email });
    if (emailExists) return res.status(400).json({ message: 'User with this email already exists' });

    const empIdExists = await User.findOne({ employeeId });
    if (empIdExists) return res.status(400).json({ message: 'User with this Employee ID already exists' });

    const employee = await User.create({
      name: name.trim(),
      email,
      password,
      role: role || 'employee',
      employeeId: employeeId.trim(),
      department: department || 'General',
      designation: designation || 'Associate',
    });

    res.status(201).json({
      message: 'Employee created successfully',
      employee: {
        _id: employee._id,
        name: employee.name,
        email: employee.email,
        employeeId: employee.employeeId,
        department: employee.department,
        designation: employee.designation,
        role: employee.role,
        status: employee.status,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error creating employee' });
  }
};

// @desc    Update an employee
// @route   PUT /api/employees/:id
// @access  Private (SuperAdmin)
export const updateEmployee = async (req, res) => {
  const { name, email, employeeId, department, designation, status, password, role, phone, address } = req.body;
  try {
    const employee = await User.findById(req.params.id);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    if (email && email !== employee.email) {
      const emailExists = await User.findOne({ email });
      if (emailExists) return res.status(400).json({ message: 'Email already in use' });
      employee.email = email;
    }

    if (employeeId && employeeId !== employee.employeeId) {
      const empIdExists = await User.findOne({ employeeId });
      if (empIdExists) return res.status(400).json({ message: 'Employee ID already in use' });
      employee.employeeId = employeeId;
    }

    employee.name = name || employee.name;
    employee.department = department || employee.department;
    employee.designation = designation || employee.designation;
    employee.status = status || employee.status;
    employee.phone = phone || employee.phone;
    employee.address = address || employee.address;
    if (role) employee.role = role;
    if (password && password.trim() !== '') employee.password = password;

    await employee.save();

    res.json({
      message: 'Employee updated successfully',
      employee: {
        _id: employee._id,
        name: employee.name,
        email: employee.email,
        employeeId: employee.employeeId,
        department: employee.department,
        designation: employee.designation,
        role: employee.role,
        status: employee.status,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error updating employee' });
  }
};

// @desc    Delete employee
// @route   DELETE /api/employees/:id
// @access  Private (SuperAdmin)
export const deleteEmployee = async (req, res) => {
  try {
    const employee = await User.findById(req.params.id);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    // Prevent deleting superadmin
    if (employee.role === 'superadmin') {
      return res.status(403).json({ message: 'Cannot delete Super Admin account' });
    }

    await Attendance.deleteMany({ employeeId: employee._id });
    await LeaveRequest.deleteMany({ createdBy: employee._id });
    await employee.deleteOne();

    res.json({ message: 'Employee and all associated records deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error deleting employee' });
  }
};

// @desc    Toggle employee active/inactive status
// @route   PATCH /api/employees/:id/toggle-status
// @access  Private (SuperAdmin)
export const toggleEmployeeStatus = async (req, res) => {
  try {
    const employee = await User.findById(req.params.id);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    if (employee.role === 'superadmin') {
      return res.status(403).json({ message: 'Cannot disable Super Admin account' });
    }

    employee.status = employee.status === 'Active' ? 'Inactive' : 'Active';
    await employee.save();

    res.json({
      message: `Employee ${employee.status === 'Active' ? 'activated' : 'deactivated'} successfully`,
      status: employee.status,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server error toggling status' });
  }
};
