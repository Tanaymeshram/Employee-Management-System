import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deleteEmployee, fetchEmployeeById } from '../services/api.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { Spinner, ErrorState } from '../components/States.jsx';
import { useToast } from '../components/Toast.jsx';
import { formatDate } from '../services/validation.js';

export default function EmployeeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchEmployeeById(id)
      .then((data) => !cancelled && setEmployee(data))
      .catch((loadError) => !cancelled && setError(loadError.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [id]);

  const onConfirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteEmployee(employee._id);
      toast.success(`"${employee.name}" was deleted.`);
      navigate('/employees');
    } catch (deleteError) {
      toast.error(deleteError.message);
      setDeleting(false);
    }
  };

  if (loading) return <Spinner label="Loading employee details…" />;
  if (error) return <ErrorState message={error} action={<Link className="btn btn-outline" to="/employees">Back to directory</Link>} />;

  const rows = [
    ['Name', employee.name],
    ['Email', employee.email],
    ['Phone', employee.phone],
    ['Department', employee.department],
    ['Designation', employee.designation],
    ['Joining Date', formatDate(employee.joiningDate)],
  ];

  return (
    <section>
      <nav className="breadcrumbs">
        <Link to="/employees">Employees</Link>
        <span>/</span>
        <span>{employee.name}</span>
      </nav>

      <header className="page-header">
        <div>
          <h1>{employee.name}</h1>
          <p className="page-subtitle">{employee.designation} · {employee.department}</p>
        </div>
        <div className="header-actions">
          <Link className="btn btn-outline" to={`/employees/${employee._id}/edit`}>Edit</Link>
          <button type="button" className="btn btn-danger" onClick={() => setConfirming(true)}>
            Delete
          </button>
        </div>
      </header>

      <div className="card details-card">
        <div className="details-avatar" aria-hidden="true">
          {employee.name.slice(0, 1).toUpperCase()}
        </div>
        <dl className="details-list">
          {rows.map(([label, value]) => (
            <div className="details-row" key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {confirming && (
        <ConfirmDialog
          title="Delete employee"
          message={`Delete "${employee.name}" (${employee.email})? This action cannot be undone.`}
          onCancel={() => setConfirming(false)}
          onConfirm={onConfirmDelete}
          busy={deleting}
        />
      )}
    </section>
  );
}
