import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createEmployee, fetchEmployeeById, updateEmployee } from '../services/api.js';
import { validateEmployee, DEFAULT_DEPARTMENTS, formatDate } from '../services/validation.js';
import { Spinner, ErrorState } from '../components/States.jsx';
import { useToast } from '../components/Toast.jsx';

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  department: '',
  designation: '',
  joiningDate: '',
};

const today = () => new Date().toISOString().slice(0, 10);

export default function EmployeeForm({ mode }) {
  const { id } = useParams();
  const isEdit = mode === 'edit';
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [departments, setDepartments] = useState(DEFAULT_DEPARTMENTS);
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    let cancelled = false;
    fetchEmployeeById(id)
      .then((employee) => {
        if (cancelled) return;
        setForm({
          name: employee.name || '',
          email: employee.email || '',
          phone: employee.phone || '',
          department: employee.department || '',
          designation: employee.designation || '',
          joiningDate: new Date(employee.joiningDate).toISOString().slice(0, 10),
        });
        if (employee.department && !DEFAULT_DEPARTMENTS.includes(employee.department)) {
          setDepartments([...DEFAULT_DEPARTMENTS, employee.department]);
        }
      })
      .catch((error) => !cancelled && setLoadError(error.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [id, isEdit]);

  const onChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();

    const validationErrors = validateEmployee(form);
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      toast.error('Please fix the highlighted fields.');
      return;
    }

    setSaving(true);
    try {
      if (isEdit) {
        await updateEmployee(id, form);
        toast.success('Employee updated successfully.');
        navigate(`/employees/${id}`);
      } else {
        const created = await createEmployee(form);
        toast.success('Employee added successfully.');
        navigate('/employees');
        return;
      }
    } catch (saveError) {
      // Surface field-level errors from the backend when present.
      if (saveError.errors && Object.keys(saveError.errors).length) {
        setErrors(saveError.errors);
      }
      toast.error(saveError.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner label="Loading employee…" />;
  if (loadError) return <ErrorState message={loadError} />;

  return (
    <section className="form-page">
      <nav className="breadcrumbs">
        <Link to="/employees">Employees</Link>
        <span>/</span>
        <span>{isEdit ? 'Edit employee' : 'Add employee'}</span>
      </nav>

      <header className="page-header">
        <div>
          <h1>{isEdit ? 'Edit Employee' : 'Add Employee'}</h1>
          <p className="page-subtitle">
            {isEdit ? `Update the record created on ${formatDate(form.joiningDate)}.` : 'Create a new employee record in the directory.'}
          </p>
        </div>
      </header>

      <form className="card form-card" onSubmit={onSubmit} noValidate>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="name">Full Name *</label>
            <input
              id="name"
              name="name"
              value={form.name}
              onChange={onChange}
              placeholder="e.g. Priya Menon"
              aria-invalid={Boolean(errors.name)}
            />
            {errors.name && <p className="field-error">{errors.name}</p>}
          </div>

          <div className="field">
            <label htmlFor="email">Email *</label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={onChange}
              placeholder="e.g. priya.menon@company.com"
              aria-invalid={Boolean(errors.email)}
            />
            {errors.email && <p className="field-error">{errors.email}</p>}
          </div>

          <div className="field">
            <label htmlFor="phone">Phone *</label>
            <input
              id="phone"
              name="phone"
              value={form.phone}
              onChange={onChange}
              placeholder="e.g. +91 98765 43210"
              aria-invalid={Boolean(errors.phone)}
            />
            {errors.phone && <p className="field-error">{errors.phone}</p>}
          </div>

          <div className="field">
            <label htmlFor="department">Department *</label>
            <input
              id="department"
              name="department"
              list="department-options"
              value={form.department}
              onChange={onChange}
              placeholder="Choose or type a department"
              aria-invalid={Boolean(errors.department)}
            />
            <datalist id="department-options">
              {departments.map((dept) => (
                <option key={dept} value={dept} />
              ))}
            </datalist>
            {errors.department && <p className="field-error">{errors.department}</p>}
          </div>

          <div className="field">
            <label htmlFor="designation">Designation *</label>
            <input
              id="designation"
              name="designation"
              value={form.designation}
              onChange={onChange}
              placeholder="e.g. Frontend Developer"
              aria-invalid={Boolean(errors.designation)}
            />
            {errors.designation && <p className="field-error">{errors.designation}</p>}
          </div>

          <div className="field">
            <label htmlFor="joiningDate">Joining Date *</label>
            <input
              id="joiningDate"
              name="joiningDate"
              type="date"
              max={today()}
              value={form.joiningDate}
              onChange={onChange}
              aria-invalid={Boolean(errors.joiningDate)}
            />
            {errors.joiningDate && <p className="field-error">{errors.joiningDate}</p>}
          </div>
        </div>

        <div className="form-actions">
          <Link className="btn btn-outline" to={isEdit ? `/employees/${id}` : '/employees'}>
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Employee'}
          </button>
        </div>
      </form>
    </section>
  );
}
