import React from 'react';
import { Link } from 'react-router-dom';
import { formatDate } from '../services/validation.js';

const COLUMNS = ['Name', 'Email', 'Phone', 'Department', 'Designation', 'Joining Date', 'Actions'];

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
                <Link className="table-name" to={`/employees/${employee._id}`}>
                  {employee.name}
                </Link>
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
