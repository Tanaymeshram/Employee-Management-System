import React from 'react';
import { Link } from 'react-router-dom';
import { formatDate } from '../services/validation.js';

const COLUMNS = ['Name', 'Email', 'Phone', 'Department', 'Designation', 'Joining Date', 'Actions'];

const initials = (name) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

const AVATAR_TONES = ['tone-a', 'tone-b', 'tone-c', 'tone-d', 'tone-e'];

const toneFor = (id) => {
  let sum = 0;
  for (let i = 0; i < id.length; i += 1) sum += id.charCodeAt(i);
  return AVATAR_TONES[sum % AVATAR_TONES.length];
};

export default function EmployeeTable({ employees, onDelete }) {
  return (
    <div className="table-wrapper">
      <table className="employee-table">
        <thead>
          <tr>
            {COLUMNS.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {employees.map((employee) => (
            <tr key={employee._id}>
              <td data-label="Name">
                <div className="name-cell">
                  <span className={`avatar ${toneFor(employee._id)}`} aria-hidden="true">
                    {initials(employee.name)}
                  </span>
                  <Link className="table-name" to={`/employees/${employee._id}`}>
                    {employee.name}
                  </Link>
                </div>
              </td>
              <td data-label="Email">{employee.email}</td>
              <td data-label="Phone">{employee.phone}</td>
              <td data-label="Department">
                <span className="badge">{employee.department}</span>
              </td>
              <td data-label="Designation">{employee.designation}</td>
              <td data-label="Joining Date">{formatDate(employee.joiningDate)}</td>
              <td data-label="Actions" className="table-actions">
                <Link className="btn btn-ghost btn-small" to={`/employees/${employee._id}`}>
                  View
                </Link>
                <Link className="btn btn-outline btn-small" to={`/employees/${employee._id}/edit`}>
                  Edit
                </Link>
                <button
                  type="button"
                  className="btn btn-danger btn-small"
                  onClick={() => onDelete(employee)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
