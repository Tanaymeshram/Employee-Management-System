import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchEmployeeStats } from '../services/api.js';
import StatCard from '../components/StatCard.jsx';
import { Spinner, ErrorState } from '../components/States.jsx';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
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

  const maxCount = stats ? Math.max(1, ...stats.departments.map((d) => d.count)) : 1;

  return (
    <section>
      <header className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="page-subtitle">Welcome back. Here is the current state of your organisation.</p>
        </div>
        <Link className="btn btn-primary" to="/employees/new">+ Add Employee</Link>
      </header>

      {loading && <Spinner label="Loading dashboard statistics…" />}

      {!loading && error && <ErrorState message={error} onRetry={loadStats} />}

      {!loading && !error && stats && (
        <>
          <div className="stat-grid">
            <StatCard icon="👥" label="Total Employees" value={stats.totalEmployees} hint="Records stored in MongoDB" />
            <StatCard icon="🗂" label="Total Departments" value={stats.totalDepartments} hint="Derived from employee records" />
          </div>

          <div className="card">
            <div className="card-head">
              <h2>Employees per Department</h2>
              <Link className="card-link" to="/employees">View directory →</Link>
            </div>

            {stats.departments.length === 0 ? (
              <p className="muted">No departments yet. Add your first employee to see statistics here.</p>
            ) : (
              <ul className="dept-list">
                {stats.departments.map((dept) => (
                  <li key={dept.department} className="dept-row">
                    <span className="dept-name">{dept.department}</span>
                    <span className="dept-bar">
                      <span
                        className="dept-bar-fill"
                        style={{ width: `${(dept.count / maxCount) * 100}%` }}
                      />
                    </span>
                    <span className="dept-count">{dept.count}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </section>
  );
}
