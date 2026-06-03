import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from './models/User.js';
import Attendance from './models/Attendance.js';
import LeaveRequest from './models/LeaveRequest.js';

dotenv.config();

const DEPARTMENTS = [
  'Sales', 'HR', 'Finance', 'Marketing', 'IT',
  'Operations', 'Customer Support', 'Administration',
  'Procurement', 'Quality Assurance',
];

const seedData = async () => {
  try {
    const mongoose = await import('mongoose');
    await mongoose.default.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/employee-attendance');
    console.log('MongoDB Connected for seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Attendance.deleteMany({});
    await LeaveRequest.deleteMany({});
    console.log('Cleared existing collections...');

    // ── Super Admin ──────────────────────────────────────────────────────
    const superAdmin = await User.create({
      name: 'Super Administrator',
      email: 'admin@gmail.com',
      password: 'Admin@143',
      role: 'superadmin',
      employeeId: 'SADM001',
      department: 'Administration',
      designation: 'Super Administrator',
      status: 'Active',
    });
    console.log('Created Super Admin');

    // ── Department Admins ────────────────────────────────────────────────
    const deptAdmins = await User.create([
      {
        name: 'Sales Admin',
        email: 'sales@gmail.com',
        password: 'Sales@143',
        role: 'admin',
        employeeId: 'ADM-SALES',
        department: 'Sales',
        designation: 'Sales Manager',
        status: 'Active',
      },
      {
        name: 'HR Admin',
        email: 'hr@gmail.com',
        password: 'HrAdmin@143',
        role: 'admin',
        employeeId: 'ADM-HR',
        department: 'HR',
        designation: 'HR Manager',
        status: 'Active',
      },
      {
        name: 'Finance Admin',
        email: 'finance@gmail.com',
        password: 'Finance@143',
        role: 'admin',
        employeeId: 'ADM-FIN',
        department: 'Finance',
        designation: 'Finance Manager',
        status: 'Active',
      },
      {
        name: 'Marketing Admin',
        email: 'marketing@gmail.com',
        password: 'Marketing@143',
        role: 'admin',
        employeeId: 'ADM-MKT',
        department: 'Marketing',
        designation: 'Marketing Manager',
        status: 'Active',
      },
      {
        name: 'IT Admin',
        email: 'it@gmail.com',
        password: 'ItAdmin@143',
        role: 'admin',
        employeeId: 'ADM-IT',
        department: 'IT',
        designation: 'IT Manager',
        status: 'Active',
      },
      {
        name: 'Operations Admin',
        email: 'operations@gmail.com',
        password: 'Operations@143',
        role: 'admin',
        employeeId: 'ADM-OPS',
        department: 'Operations',
        designation: 'Operations Manager',
        status: 'Active',
      },
    ]);
    console.log('Created Department Admins');

    // ── Sample Employees ─────────────────────────────────────────────────
    const employees = await User.create([
      {
        name: 'Alice Johnson',
        email: 'alice@company.com',
        password: 'Alice@143',
        role: 'employee',
        employeeId: 'EMP001',
        department: 'Sales',
        designation: 'Sales Executive',
        status: 'Active',
      },
      {
        name: 'Bob Smith',
        email: 'bob@company.com',
        password: 'Bob@1234',
        role: 'employee',
        employeeId: 'EMP002',
        department: 'IT',
        designation: 'Software Developer',
        status: 'Active',
      },
      {
        name: 'Carol Williams',
        email: 'carol@company.com',
        password: 'Carol@143',
        role: 'employee',
        employeeId: 'EMP003',
        department: 'HR',
        designation: 'HR Executive',
        status: 'Active',
      },
      {
        name: 'David Brown',
        email: 'david@company.com',
        password: 'David@143',
        role: 'employee',
        employeeId: 'EMP004',
        department: 'Finance',
        designation: 'Finance Analyst',
        status: 'Active',
      },
      {
        name: 'Eva Martinez',
        email: 'eva@company.com',
        password: 'Eva@12345',
        role: 'employee',
        employeeId: 'EMP005',
        department: 'Marketing',
        designation: 'Marketing Executive',
        status: 'Active',
      },
      {
        name: 'Frank Wilson',
        email: 'frank@company.com',
        password: 'Frank@143',
        role: 'employee',
        employeeId: 'EMP006',
        department: 'Operations',
        designation: 'Operations Specialist',
        status: 'Active',
      },
      {
        name: 'Grace Lee',
        email: 'grace@company.com',
        password: 'Grace@143',
        role: 'employee',
        employeeId: 'EMP007',
        department: 'Customer Support',
        designation: 'Support Representative',
        status: 'Active',
      },
      {
        name: 'Henry Davis',
        email: 'henry@company.com',
        password: 'Henry@143',
        role: 'employee',
        employeeId: 'EMP008',
        department: 'Quality Assurance',
        designation: 'QA Analyst',
        status: 'Active',
      },
    ]);
    console.log('Created Sample Employees');

    // ── Seed Attendance ──────────────────────────────────────────────────
    const getPastDateStr = (daysAgo) => {
      const d = new Date();
      d.setDate(d.getDate() - daysAgo);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    const getPastDateObj = (daysAgo, hour, minute) => {
      const d = new Date();
      d.setDate(d.getDate() - daysAgo);
      d.setHours(hour, minute, 0, 0);
      return d;
    };

    const attendances = [];
    const allEmployees = employees;

    const attendanceTemplates = [
      { h: 9, m: 10, checkoutH: 18, checkoutM: 0, status: 'Present' },
      { h: 9, m: 45, checkoutH: 18, checkoutM: 15, status: 'Late' },
      { h: 9, m: 5, checkoutH: 18, checkoutM: 0, status: 'Present' },
      { h: 10, m: 15, checkoutH: 18, checkoutM: 30, status: 'Late' },
      { h: 9, m: 20, checkoutH: 13, checkoutM: 0, status: 'Half Day' },
      { h: 9, m: 0, checkoutH: 18, checkoutM: 0, status: 'Present' },
    ];

    for (const emp of allEmployees) {
      for (let day = 1; day <= 30; day++) {
        const skip = Math.random() < 0.15; // ~15% chance absent (no record)
        if (skip) continue;
        const tmpl = attendanceTemplates[Math.floor(Math.random() * attendanceTemplates.length)];
        attendances.push({
          employeeId: emp._id,
          date: getPastDateStr(day),
          checkIn: getPastDateObj(day, tmpl.h, tmpl.m),
          checkOut: getPastDateObj(day, tmpl.checkoutH, tmpl.checkoutM),
          status: tmpl.status,
        });
      }
    }

    await Attendance.insertMany(attendances);
    console.log(`Seeded ${attendances.length} Attendance records`);

    // ── Seed Leave Requests ──────────────────────────────────────────────
    const leaveTypes = ['Casual Leave', 'Sick Leave', 'Earned Leave', 'Unpaid Leave'];
    const leaveStatuses = ['Pending', 'Approved', 'Rejected'];

    const leaves = [];
    for (const emp of allEmployees) {
      for (let i = 0; i < 3; i++) {
        const daysAgo = Math.floor(Math.random() * 60) + 1;
        const duration = Math.floor(Math.random() * 3) + 1;
        const status = leaveStatuses[Math.floor(Math.random() * leaveStatuses.length)];
        const leave = {
          createdBy: emp._id,
          leaveType: leaveTypes[Math.floor(Math.random() * leaveTypes.length)],
          startDate: getPastDateObj(daysAgo, 9, 0),
          endDate: getPastDateObj(daysAgo - duration, 18, 0),
          reason: [
            'Family emergency situation',
            'Medical appointment and recovery',
            'Personal work that requires attention',
            'Fever and flu symptoms',
            'Annual family vacation',
          ][Math.floor(Math.random() * 5)],
          status,
        };
        if (status !== 'Pending') {
          // pick the admin for their department
          const deptAdmin = deptAdmins.find(a => a.department === emp.department);
          leave.actionBy = deptAdmin ? deptAdmin._id : superAdmin._id;
          leave.actionDate = getPastDateObj(daysAgo + 1, 10, 0);
          leave.adminRemarks = status === 'Approved' ? 'Approved. Enjoy your leave.' : 'Rejected due to project commitments.';
        }
        leaves.push(leave);
      }
    }

    await LeaveRequest.insertMany(leaves);
    console.log(`Seeded ${leaves.length} Leave requests`);

    console.log('\n✅ Database Seeding Completed Successfully!');
    console.log('\n📋 Default Login Credentials:');
    console.log('  Super Admin: admin@gmail.com / Admin@143');
    console.log('  Sales Admin: sales@gmail.com / Sales@143');
    console.log('  HR Admin:    hr@gmail.com    / Hr@143');
    console.log('  Finance Admin: finance@gmail.com / Finance@143');
    console.log('  IT Admin:    it@gmail.com    / It@143');
    console.log('  Sample Employee: alice@company.com / Alice@143');
    process.exit(0);
  } catch (error) {
    console.error('Seeding Failed:', error);
    process.exit(1);
  }
};

seedData();
