/**
 * API integration tests for the Employee Management System.
 *
 * The suite starts a real in-memory MongoDB (mongodb-memory-server), points
 * MONGO_URI at it, requires the Express app and exercises every endpoint with
 * supertest. This validates the Mongoose model, validation, duplicate email
 * handling, search/filter queries and HTTP status codes against a genuine
 * MongoDB server without needing an Atlas connection string on this machine.
 */
const assert = require('node:assert/strict');
const { test, before, after } = require('node:test');
const request = require('supertest');

process.env.PORT = '5999';
process.env.CLIENT_ORIGIN = '*';

const { MongoMemoryServer } = require('mongodb-memory-server');

let mongod;
let app;
let server;

const validEmployee = {
  name: 'Aarav Sharma',
  email: 'aarav.sharma@example.com',
  phone: '+91 98765 43210',
  department: 'Engineering',
  designation: 'Frontend Developer',
  joiningDate: '2023-04-10',
};

before(async () => {
  mongod = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongod.getUri('employees_test');
  const connectDB = require('../config/db');
  await connectDB();
  app = require('../server');
  server = app.listen(0);
});

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  const mongoose = require('mongoose');
  await mongoose.connection.close();
  if (mongod) await mongod.stop();
});

test('health endpoint reports a connected database', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.database, 'connected');
});

test('GET /api/employees starts empty (empty state support)', async () => {
  const res = await request(app).get('/api/employees');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.count, 0);
  assert.deepEqual(res.body.data, []);
});

test('POST /api/employees rejects an invalid body with 400 and field errors', async () => {
  const res = await request(app).post('/api/employees').send({});
  assert.equal(res.status, 400);
  assert.equal(res.body.success, false);
  for (const field of ['name', 'email', 'phone', 'department', 'designation', 'joiningDate']) {
    assert.ok(res.body.errors[field], `expected error for ${field}`);
  }
});

test('POST /api/employees rejects a malformed email and phone', async () => {
  const res = await request(app)
    .post('/api/employees')
    .send({ ...validEmployee, email: 'not-an-email', phone: 'abc', joiningDate: 'not-a-date' });
  assert.equal(res.status, 400);
  assert.ok(res.body.errors.email);
  assert.ok(res.body.errors.phone);
  assert.ok(res.body.errors.joiningDate);
});

test('POST /api/employees rejects a future joining date', async () => {
  const future = new Date();
  future.setFullYear(future.getFullYear() + 1);
  const res = await request(app).post('/api/employees').send({ ...validEmployee, joiningDate: future.toISOString() });
  assert.equal(res.status, 400);
  assert.ok(res.body.errors.joiningDate);
});

test('POST /api/employees creates an employee with all six fields (201)', async () => {
  const res = await request(app).post('/api/employees').send(validEmployee);
  assert.equal(res.status, 201);
  assert.equal(res.body.success, true);
  const emp = res.body.data;
  assert.ok(emp._id);
  assert.equal(emp.name, validEmployee.name);
  assert.equal(emp.email, validEmployee.email);
  assert.equal(emp.phone, validEmployee.phone);
  assert.equal(emp.department, validEmployee.department);
  assert.equal(emp.designation, validEmployee.designation);
  assert.equal(new Date(emp.joiningDate).toISOString().slice(0, 10), validEmployee.joiningDate);
});

test('POST /api/employees rejects a duplicate email with 400', async () => {
  const res = await request(app)
    .post('/api/employees')
    .send({ ...validEmployee, name: 'Someone Else' });
  assert.equal(res.status, 400);
  assert.equal(res.body.success, false);
  assert.ok(/already exists/i.test(res.body.message));
});

test('seed extra employees for listing, search and filtering', async () => {
  const seeds = [
    { ...validEmployee, name: 'Bhavna Iyer', email: 'bhavna.iyer@example.com', department: 'Engineering', designation: 'Backend Developer', joiningDate: '2022-08-01' },
    { ...validEmployee, name: 'Chetan Verma', email: 'chetan.verma@example.com', department: 'Marketing', designation: 'SEO Specialist', joiningDate: '2024-01-15' },
    { ...validEmployee, name: 'Deepa Nair', email: 'deepa.nair@example.com', department: 'Human Resources', designation: 'HR Executive', joiningDate: '2023-11-02' },
    { ...validEmployee, name: 'Farhan Khan', email: 'farhan.khan@example.com', department: 'Finance', designation: 'Accountant', joiningDate: '2021-06-20' },
  ];
  for (const seed of seeds) {
    const res = await request(app).post('/api/employees').send(seed);
    assert.equal(res.status, 201);
  }
});

test('GET /api/employees lists every persisted record', async () => {
  const res = await request(app).get('/api/employees');
  assert.equal(res.status, 200);
  assert.equal(res.body.count, 5);
  assert.equal(res.body.data.length, 5);
});

test('GET /api/employees persists records across requests (MongoDB storage, not mock data)', async () => {
  const res = await request(app).get('/api/employees');
  assert.equal(res.status, 200);
  const stored = res.body.data.find((e) => e.email === validEmployee.email);
  assert.ok(stored, 'created record must survive a later read');
});

test('name search is case-insensitive and partial', async () => {
  const res = await request(app).get('/api/employees?search=aar');
  assert.equal(res.status, 200);
  assert.equal(res.body.count, 1);
  assert.equal(res.body.data[0].name, 'Aarav Sharma');
});

test('name search with no matches returns an empty list with 200', async () => {
  const res = await request(app).get('/api/employees?search=zzzznope');
  assert.equal(res.status, 200);
  assert.equal(res.body.count, 0);
  assert.deepEqual(res.body.data, []);
});

test('department filter returns only matching employees', async () => {
  const res = await request(app).get('/api/employees?department=Engineering');
  assert.equal(res.status, 200);
  assert.equal(res.body.count, 2);
  assert.ok(res.body.data.every((e) => e.department === 'Engineering'));
});

test('department filter "All" returns every employee', async () => {
  const res = await request(app).get('/api/employees?department=All');
  assert.equal(res.status, 200);
  assert.equal(res.body.count, 5);
});

test('combined search and department filter narrows results', async () => {
  const res = await request(app).get('/api/employees?search=bhav&department=Engineering');
  assert.equal(res.status, 200);
  assert.equal(res.body.count, 1);
  assert.equal(res.body.data[0].name, 'Bhavna Iyer');

  const none = await request(app).get('/api/employees?search=bhav&department=Finance');
  assert.equal(none.status, 200);
  assert.equal(none.body.count, 0);
});

test('search input is treated as text, not regex operators', async () => {
  const res = await request(app).get('/api/employees?search=.*');
  assert.equal(res.status, 200);
  assert.equal(res.body.count, 0);
});

test('GET /api/employees/stats reports counts computed from records', async () => {
  const res = await request(app).get('/api/employees/stats');
  assert.equal(res.status, 200);
  assert.equal(res.body.data.totalEmployees, 5);
  assert.equal(res.body.data.totalDepartments, 4);
  const engineering = res.body.data.departments.find((d) => d.department === 'Engineering');
  assert.equal(engineering.count, 2);
});

let employeeId;

test('GET /api/employees/:id returns a single employee', async () => {
  const list = await request(app).get('/api/employees?search=aarav');
  employeeId = list.body.data[0]._id;

  const res = await request(app).get(`/api/employees/${employeeId}`);
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.data._id, employeeId);
  assert.equal(res.body.data.designation, 'Frontend Developer');
});

test('GET /api/employees/:id returns 404 for an unknown id', async () => {
  const res = await request(app).get('/api/employees/64b0f0f0f0f0f0f0f0f0f0f0');
  assert.equal(res.status, 404);
  assert.equal(res.body.success, false);
});

test('GET /api/employees/:id returns 400 for a malformed id', async () => {
  const res = await request(app).get('/api/employees/not-an-object-id');
  assert.equal(res.status, 400);
});

test('PUT /api/employees/:id rejects invalid updates with 400', async () => {
  const res = await request(app).put(`/api/employees/${employeeId}`).send({ name: '' });
  assert.equal(res.status, 400);
  assert.ok(res.body.errors.name);
});

test('PUT /api/employees/:id blocks an email already used by another employee', async () => {
  const res = await request(app)
    .put(`/api/employees/${employeeId}`)
    .send({ ...validEmployee, email: 'bhavna.iyer@example.com' });
  assert.equal(res.status, 400);
  assert.ok(/already exists/i.test(res.body.message));
});

test('PUT /api/employees/:id updates and returns the modified record (200)', async () => {
  const res = await request(app)
    .put(`/api/employees/${employeeId}`)
    .send({ ...validEmployee, designation: 'Senior Frontend Developer', department: 'Design' });
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.data.designation, 'Senior Frontend Developer');
  assert.equal(res.body.data.department, 'Design');

  const stored = await request(app).get(`/api/employees/${employeeId}`);
  assert.equal(stored.body.data.designation, 'Senior Frontend Developer');
});

test('PUT /api/employees/:id returns 404 for an unknown id', async () => {
  const res = await request(app)
    .put('/api/employees/64b0f0f0f0f0f0f0f0f0f0f0')
    .send(validEmployee);
  assert.equal(res.status, 404);
});

test('DELETE /api/employees/:id removes the record (200)', async () => {
  const res = await request(app).delete(`/api/employees/${employeeId}`);
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);

  const after = await request(app).get('/api/employees');
  assert.equal(after.body.count, 4);
  assert.ok(!after.body.data.some((e) => e._id === employeeId));
});

test('DELETE /api/employees/:id returns 404 after deletion', async () => {
  const res = await request(app).delete(`/api/employees/${employeeId}`);
  assert.equal(res.status, 404);
});

test('unknown routes return JSON 404', async () => {
  const res = await request(app).get('/api/nope');
  assert.equal(res.status, 404);
  assert.equal(res.body.success, false);
});
