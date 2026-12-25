const mongoose = require('mongoose');
const { Employee, EMAIL_REGEX, PHONE_REGEX } = require('../models/Employee');
const { asyncHandler } = require('../middleware/errorHandler');

/**
 * Validates the six employee fields. Used for both create and update so
 * the API can never persist an incomplete or malformed record.
 * Returns null when valid, otherwise an object of field -> message.
 */
const validateEmployeePayload = (body = {}) => {
  const errors = {};
  const { name, email, phone, department, designation, joiningDate } = body;

  if (name === undefined || name === null || String(name).trim() === '') {
    errors.name = 'Name is required';
  } else if (String(name).trim().length < 2 || String(name).trim().length > 80) {
    errors.name = 'Name must be between 2 and 80 characters';
  }

  if (email === undefined || email === null || String(email).trim() === '') {
    errors.email = 'Email is required';
  } else if (!EMAIL_REGEX.test(String(email).trim())) {
    errors.email = 'Email must be a valid email address';
  }

  if (phone === undefined || phone === null || String(phone).trim() === '') {
    errors.phone = 'Phone is required';
  } else if (!/^[+]?[\d\s().-]{7,20}$/.test(String(phone).trim())) {
    errors.phone = 'Phone must be a valid phone number (7-20 digits)';
  }

  if (department === undefined || department === null || String(department).trim() === '') {
    errors.department = 'Department is required';
  }

  if (designation === undefined || designation === null || String(designation).trim() === '') {
    errors.designation = 'Designation is required';
  }

  if (joiningDate === undefined || joiningDate === null || String(joiningDate).trim() === '') {
    errors.joiningDate = 'Joining date is required';
  } else if (Number.isNaN(new Date(joiningDate).getTime())) {
    errors.joiningDate = 'Joining date must be a valid date';
  } else if (new Date(joiningDate) > new Date()) {
    errors.joiningDate = 'Joining date cannot be in the future';
  }

  return Object.keys(errors).length ? errors : null;
};

const toEmployeeFields = (body) => ({
  name: String(body.name).trim(),
  email: String(body.email).trim().toLowerCase(),
  phone: String(body.phone).trim(),
  department: String(body.department).trim(),
  designation: String(body.designation).trim(),
  joiningDate: new Date(body.joiningDate),
});

/**
 * Escapes user input before building a RegExp so search cannot inject
 * regex operators.
 */
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * @route   POST /api/employees
 * @desc    Create a new employee
 * @access  Public
 */
const createEmployee = asyncHandler(async (req, res) => {
  const validationErrors = validateEmployeePayload(req.body);
  if (validationErrors) {
    return res.status(400).json({ success: false, message: 'Validation failed', errors: validationErrors });
  }

  const fields = toEmployeeFields(req.body);

  const existing = await Employee.findOne({ email: fields.email }).lean();
  if (existing) {
    return res.status(400).json({
      success: false,
      message: 'An employee with this email already exists',
      field: 'email',
    });
  }

  const employee = await Employee.create(fields);
  return res.status(201).json({ success: true, message: 'Employee created successfully', data: employee });
});

/**
 * @route   GET /api/employees?search=&department=
 * @desc    List employees with optional case-insensitive name search and
 *          department filter (combined when both are provided).
 * @access  Public
 */
const getEmployees = asyncHandler(async (req, res) => {
  const { search, department } = req.query;

  const filter = {};

  if (search && String(search).trim() !== '') {
    filter.name = { $regex: escapeRegex(String(search).trim()), $options: 'i' };
  }

  if (department && String(department).trim() !== '' && String(department).toLowerCase() !== 'all') {
    filter.department = String(department).trim();
  }

  const employees = await Employee.find(filter).sort({ createdAt: -1 }).lean();
  return res.status(200).json({ success: true, count: employees.length, data: employees });
});

/**
 * @route   GET /api/employees/stats
 * @desc    Dashboard statistics computed from real employee records.
 * @access  Public
 */
const getEmployeeStats = asyncHandler(async (req, res) => {
  const [totalEmployees, departmentStats] = await Promise.all([
    Employee.countDocuments({}),
    Employee.aggregate([
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
  ]);

  const departments = departmentStats.map((d) => ({ department: d._id, count: d.count }));

  return res.status(200).json({
    success: true,
    data: {
      totalEmployees,
      totalDepartments: departments.length,
      departments,
    },
  });
});

/**
 * @route   GET /api/employees/:id
 * @desc    Get a single employee by id
 * @access  Public
 */
const getEmployeeById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ success: false, message: 'Invalid employee id' });
  }

  const employee = await Employee.findById(id).lean();

  if (!employee) {
    return res.status(404).json({ success: false, message: 'Employee not found' });
  }

  return res.status(200).json({ success: true, data: employee });
});

/**
 * @route   PUT /api/employees/:id
 * @desc    Update an employee (full record, prefilled form)
 * @access  Public
 */
const updateEmployee = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ success: false, message: 'Invalid employee id' });
  }

  const validationErrors = validateEmployeePayload(req.body);
  if (validationErrors) {
    return res.status(400).json({ success: false, message: 'Validation failed', errors: validationErrors });
  }

  const fields = toEmployeeFields(req.body);

  let employee = await Employee.findById(id);
  if (!employee) {
    return res.status(404).json({ success: false, message: 'Employee not found' });
  }

  const duplicate = await Employee.findOne({ email: fields.email, _id: { $ne: id } }).lean();
  if (duplicate) {
    return res.status(400).json({
      success: false,
      message: 'An employee with this email already exists',
      field: 'email',
    });
  }

  employee = await Employee.findByIdAndUpdate(id, fields, {
    new: true,
    runValidators: true,
  });

  return res.status(200).json({ success: true, message: 'Employee updated successfully', data: employee });
});

/**
 * @route   DELETE /api/employees/:id
 * @desc    Delete an employee by id
 * @access  Public
 */
const deleteEmployee = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ success: false, message: 'Invalid employee id' });
  }

  const employee = await Employee.findByIdAndDelete(id);

  if (!employee) {
    return res.status(404).json({ success: false, message: 'Employee not found' });
  }

  return res.status(200).json({ success: true, message: 'Employee deleted successfully', data: employee });
});

module.exports = {
  createEmployee,
  getEmployees,
  getEmployeeStats,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
};
