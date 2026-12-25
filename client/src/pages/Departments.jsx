import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchEmployeeStats, fetchEmployees } from '../services/api.js';
import { Spinner, ErrorState, EmptyState } from '../components/States.jsx';
import { useToast } from '../components/Toast.jsx';

export default function Departments() {
  const toast = useToast();
  const [stats, setStats] = useState(null);
  const [selected, setSelected] = useState('');
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listing, setListing] = useState(false);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setStats(await fetchEmployeeStats());
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  // Show the employees of the selected department straight from the API
  // (same department filter endpoint used by the directory page).
  useEffect(() => {
    if (!selected) {
      setEmployees([]);
      return;
    }
    let cancelled = false;
    setListing(true);
    fetchEmployees({ department: selected })
      .then((data) => !cancelled && setEmployees(data))
      .catch((listError) => {
        if (!cancelled) {
          toast.error(listError.message);
          setEmployees([]);
        }
      })
      .finally(() => !cancelled && setListing(false));
    return () => {
      cancelled = true;
    };
  }, [selected, toast]);

  if (loading) return <Spinner label="Loading department statistics…" />;
  if (error) return <ErrorState message={error} onRetry={loadStats} />;

  return (
    <section>
      <header className="page-header">
        <div>
          <h1>Departments</h1>
          <p className="page-subtitle">Department-wise employee distribution, computed from live records.</p>
        </div>
        <Link className="btn btn-primary" to="/employees/new">+ Add Employee</Link>
      </header>

      {!stats || stats.departments.length === 0 ? (
        <EmptyState
          title="No departments yet"
          message="Departments appear here as soon as employees are added to the database."
          action={<Link className="btn btn-primary" to="/employees/new">+ Add Employee</Link>}
        />
      ) : (
        <div className="dept-grid">
          {stats.departments.map((dept) => (
            <button
              type="button"
              key={dept.department}
              className={`dept-card ${selected === dept.department ? 'dept-card-active' : ''}`}
              onClick={() => setSelected(dept.department === selected ? '' : dept.department)}
            >
              <p className="dept-card-count">{dept.count}</p>
              <p className="dept-card-name">{dept.department}</p>
              <p className="dept-card-hint">
                {dept.count === 1 ? '1 employee' : `${dept.count} employees`}
              </p>
            </button>
          ))}
        </div>
      )}

      {selected && (
        <div className="card">
          <div className="card-head">
            <h2>{selected} — team members</h2>
            <Link className="card-link" to="/employees">Open directory →</Link>
          </div>
          {listing ? (
            <p className="muted">Loading employees…</p>
          ) : employees.length === 0 ? (
            <p className="muted">No employees listed under this department.</p>
          ) : (
            <ul className="team-list">
              {employees.map((employee) => (
                <li key={employee._id} className="team-row">
                  <Link className="table-name" to={`/employees/${employee._id}`}>{employee.name}</Link>
                  <span className="muted">{employee.designation}</span>
                  <span className="muted">{employee.email}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
