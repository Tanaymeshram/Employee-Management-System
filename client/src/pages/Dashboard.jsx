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
      <header className="page-header dashboard-header">
        <div>
          <p className="page-eyebrow">{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
          <h1>Welcome back 👋</h1>
          <p className="page-subtitle">Here is the current state of your organisation, straight from MongoDB.</p>
        </div>
        <Link className="btn btn-primary" to="/employees/new">+ Add Employee</Link>
      </header>

      {loading && <Spinner label="Loading dashboard statistics…" />}

      {!loading && error && <ErrorState message={error} onRetry={loadStats} />}

      {!loading && !error && stats && (
        <>
          <div className="stat-grid">
            <StatCard icon="👥" label="Total Employees" value={stats.totalEmployees} hint="Records stored in MongoDB" accent="accent-indigo" />
            <StatCard icon="🗂" label="Total Departments" value={stats.totalDepartments} hint="Derived from employee records" accent="accent-sky" />
            <StatCard
              icon="⭐"
              label="Largest Department"
              value={stats.departments.length ? stats.departments[0].department : '—'}
              hint={stats.departments.length ? `${stats.departments[0].count} employees` : 'No records yet'}
              accent="accent-amber"
            />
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
