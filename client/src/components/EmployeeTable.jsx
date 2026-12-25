import React from 'react';
import { Link } from 'react-router-dom';
import { formatDate } from '../services/validation.js';

const COLUMNS = ['Name', 'Email', 'Phone', 'Department', 'Designation', 'Joining Date', 'Actions'];

/* ── Avatar helpers ─────────────────────────────────────── */
const initials = (name) =>
  name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');

const TONES = ['tone-a', 'tone-b', 'tone-c', 'tone-d', 'tone-e'];
const toneFor = (id) => {
  let s = 0;
  for (let i = 0; i < id.length; i++) s += id.charCodeAt(i);
  return TONES[s % TONES.length];
};

export default function EmployeeTable({ employees, onDelete }) {
  return (
    <>
      {/* ── Desktop table (hidden on mobile via CSS) ── */}
      <div className="table-wrapper">
        <table className="employee-table">
          <thead>
            <tr>
              {COLUMNS.map((col) => <th key={col} scope="col">{col}</th>)}
            </tr>
          </thead>
          <tbody>
            {employees.map((emp) => (
              <tr key={emp._id}>
                <td data-label="Name">
                  <div className="name-cell">
                    <span className={`avatar ${toneFor(emp._id)}`} aria-hidden="true">
                      {initials(emp.name)}
                    </span>
                    <Link className="table-name" to={`/employees/${emp._id}`}>{emp.name}</Link>
                  </div>
                </td>
                <td data-label="Email">{emp.email}</td>
                <td data-label="Phone">{emp.phone}</td>
                <td data-label="Department"><span className="badge">{emp.department}</span></td>
                <td data-label="Designation">{emp.designation}</td>
                <td data-label="Joining Date">{formatDate(emp.joiningDate)}</td>
                <td data-label="Actions" className="table-actions">
                  <Link  className="btn btn-ghost btn-small"   to={`/employees/${emp._id}`}>View</Link>
                  <Link  className="btn btn-outline btn-small" to={`/employees/${emp._id}/edit`}>Edit</Link>
                  <button type="button" className="btn btn-danger btn-small" onClick={() => onDelete(emp)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ── Mobile cards (shown only on small screens via CSS) ── */}
      <div className="employee-cards">
        {employees.map((emp) => (
          <div key={emp._id} className="emp-card">
            <div className="emp-card-header">
              <div className="emp-card-identity">
                <span className={`avatar ${toneFor(emp._id)}`} aria-hidden="true">
                  {initials(emp.name)}
                </span>
                <div>
                  <p className="emp-card-name">{emp.name}</p>
                  <p className="emp-card-role">{emp.designation}</p>
                </div>
              </div>
              <span className="badge">{emp.department}</span>
            </div>

            <div className="emp-card-body">
              <div className="emp-card-row">
                <span className="emp-card-label">Email</span>
                <span className="emp-card-value">{emp.email}</span>
              </div>
              <div className="emp-card-row">
                <span className="emp-card-label">Phone</span>
                <span className="emp-card-value">{emp.phone}</span>
              </div>
              <div className="emp-card-row">
                <span className="emp-card-label">Joined</span>
                <span className="emp-card-value">{formatDate(emp.joiningDate)}</span>
              </div>
            </div>

            <div className="emp-card-actions">
              <Link  className="btn btn-ghost btn-small"   to={`/employees/${emp._id}`}>View</Link>
              <Link  className="btn btn-outline btn-small" to={`/employees/${emp._id}/edit`}>Edit</Link>
              <button type="button" className="btn btn-danger btn-small" onClick={() => onDelete(emp)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
