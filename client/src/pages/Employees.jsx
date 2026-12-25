import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteEmployee, fetchEmployeeStats, fetchEmployees } from '../services/api.js';
import EmployeeTable from '../components/EmployeeTable.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { Spinner, EmptyState, ErrorState } from '../components/States.jsx';
import { useToast } from '../components/Toast.jsx';
import { DEFAULT_DEPARTMENTS } from '../services/validation.js';

export default function Employees() {
  const toast = useToast();

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('All');
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState(DEFAULT_DEPARTMENTS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const searchTimer = useRef(null);

  // Debounced search so typing does not spam the API.
  useEffect(() => {
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => clearTimeout(searchTimer.current);
  }, [searchInput]);

  const loadEmployees = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setEmployees(await fetchEmployees({ search, department }));
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, [search, department]);

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  // Department filter options: defaults plus every department that exists in
  // the database (computed from real records, never hardcoded statistics).
  useEffect(() => {
    let cancelled = false;
    fetchEmployeeStats()
      .then((stats) => {
        if (cancelled) return;
        const names = stats.departments.map((d) => d.department);
        setDepartments([...new Set([...DEFAULT_DEPARTMENTS, ...names])].sort());
      })
      .catch(() => {
        // Keeping the default list is fine; filtering still works.
      });
    return () => {
      cancelled = true;
    };
  }, [employees]);

  const activeFilters = useMemo(
    () => Boolean(search) || department !== 'All',
    [search, department]
  );

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteEmployee(pendingDelete._id);
      setEmployees((current) => current.filter((e) => e._id !== pendingDelete._id));
      toast.success(`"${pendingDelete.name}" was deleted.`);
      setPendingDelete(null);
      loadEmployees();
    } catch (deleteError) {
      toast.error(deleteError.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section>
      <header className="page-header">
        <div>
          <h1>Employee Directory</h1>
          <p className="page-subtitle">
            {loading ? 'Loading…' : `${employees.length} employee${employees.length === 1 ? '' : 's'} found`}
          </p>
        </div>
        <Link className="btn btn-primary" to="/employees/new">+ Add Employee</Link>
      </header>

      <div className="card toolbar">
        <div className="field field-grow">
          <label htmlFor="search">Search by name</label>
          <input
            id="search"
            type="search"
            placeholder="Type a name to search…"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="department">Department</label>
          <select
            id="department"
            value={department}
            onChange={(event) => setDepartment(event.target.value)}
          >
            <option value="All">All Departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        {activeFilters && (
          <button
            type="button"
            className="btn btn-outline toolbar-reset"
            onClick={() => {
              setSearchInput('');
              setDepartment('All');
            }}
          >
            Reset
          </button>
        )}
      </div>

      {loading && <Spinner />}

      {!loading && error && <ErrorState message={error} onRetry={loadEmployees} />}

      {!loading && !error && employees.length === 0 && (
        <EmptyState
          title="No employees found"
          message={
            activeFilters
              ? 'No records match the current search and department filter. Try resetting them.'
              : 'There are no employees in the database yet. Create the first record.'
          }
          action={<Link className="btn btn-primary" to="/employees/new">+ Add Employee</Link>}
        />
      )}

      {!loading && !error && employees.length > 0 && (
        <EmployeeTable employees={employees} onDelete={setPendingDelete} />
      )}

      {pendingDelete && (
        <ConfirmDialog
          title="Delete employee"
          message={`Delete "${pendingDelete.name}" (${pendingDelete.email})? This action cannot be undone.`}
          onCancel={() => setPendingDelete(null)}
          onConfirm={confirmDelete}
          busy={deleting}
        />
      )}
    </section>
  );
}
