import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createEmployee, fetchEmployeeById, updateEmployee } from '../services/api.js';
import { validateEmployee, DEFAULT_DEPARTMENTS, formatDate } from '../services/validation.js';
import { Spinner, ErrorState } from '../components/States.jsx';
import { useToast } from '../components/Toast.jsx';

const EMPTY_FORM = { name: '', email: '', phone: '', department: '', designation: '', joiningDate: '' };
const today = () => new Date().toISOString().slice(0, 10);

export default function EmployeeForm({ mode }) {
  const { id }   = useParams();
  const isEdit   = mode === 'edit';
  const navigate = useNavigate();
  const toast    = useToast();

  const [form,      setForm]      = useState(EMPTY_FORM);
  const [errors,    setErrors]    = useState({});
  const [touched,   setTouched]   = useState({});
  const [depts,     setDepts]     = useState(DEFAULT_DEPARTMENTS);
  const [loading,   setLoading]   = useState(isEdit);
  const [loadError, setLoadError] = useState('');
  const [saving,    setSaving]    = useState(false);
  const [submitted, setSubmitted] = useState(false);

  /* Pre-fill form when editing */
  useEffect(() => {
    if (!isEdit) return;
    let cancelled = false;
    fetchEmployeeById(id)
      .then((emp) => {
        if (cancelled) return;
        setForm({
          name:        emp.name        || '',
          email:       emp.email       || '',
          phone:       emp.phone       || '',
          department:  emp.department  || '',
          designation: emp.designation || '',
          joiningDate: new Date(emp.joiningDate).toISOString().slice(0, 10),
        });
        if (emp.department && !DEFAULT_DEPARTMENTS.includes(emp.department))
          setDepts((d) => [...d, emp.department]);
      })
      .catch((err) => !cancelled && setLoadError(err.message))
      .finally(()  => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [id, isEdit]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (submitted) {
      /* Live re-validate after first submit so errors clear as user types */
      const errs = validateEmployee({ ...form, [name]: value });
      setErrors(errs);
    } else {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const onBlur = (e) => {
    setTouched((t) => ({ ...t, [e.target.name]: true }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);

    /* ── Frontend validation ── */
    const clientErrors = validateEmployee(form);
    if (Object.keys(clientErrors).length) {
      setErrors(clientErrors);
      toast.error('Please fix the highlighted fields before saving.');
      return;
    }

    setSaving(true);
    try {
      if (isEdit) {
        await updateEmployee(id, form);
        toast.success('Employee updated successfully.');
        navigate(`/employees/${id}`);
      } else {
        await createEmployee(form);
        toast.success('Employee added successfully.');
        navigate('/employees');
      }
    } catch (err) {
      /* ── Backend validation errors surfaced in the form ── */
      if (err.errors && Object.keys(err.errors).length) {
        setErrors(err.errors);
        toast.error('The server rejected some fields. Please review and try again.');
      } else {
        toast.error(err.message);
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading)   return <Spinner label="Loading employee…" />;
  if (loadError) return <ErrorState message={loadError} />;

  const errorList = Object.values(errors).filter(Boolean);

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
            {isEdit
              ? `Updating record — joined ${formatDate(form.joiningDate)}.`
              : 'All six fields are required. The email must be unique.'}
          </p>
        </div>
      </header>

      <form className="card form-card" onSubmit={onSubmit} noValidate>

        {/* Validation error summary — visible after first submit attempt */}
        {submitted && errorList.length > 0 && (
          <div className="form-error-banner" role="alert">
            <span>⚠</span>
            <div>
              <strong>Please fix {errorList.length} error{errorList.length > 1 ? 's' : ''}:</strong>
              <ul>
                {errorList.map((msg, i) => <li key={i}>{msg}</li>)}
              </ul>
            </div>
          </div>
        )}

        <div className="form-grid">

          {/* ── Name ── */}
          <div className="field">
            <label htmlFor="name">Full Name <span aria-hidden="true">*</span></label>
            <input
              id="name" name="name" value={form.name}
              onChange={onChange} onBlur={onBlur}
              placeholder="e.g. Priya Menon"
              aria-required="true"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'err-name' : undefined}
            />
            {errors.name
              ? <p id="err-name" className="field-error">{errors.name}</p>
              : touched.name && form.name && <p className="field-ok">Looks good</p>}
          </div>

          {/* ── Email ── */}
          <div className="field">
            <label htmlFor="email">Email Address <span aria-hidden="true">*</span></label>
            <input
              id="email" name="email" type="email" value={form.email}
              onChange={onChange} onBlur={onBlur}
              placeholder="e.g. priya.menon@company.com"
              aria-required="true"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'err-email' : undefined}
            />
            {errors.email
              ? <p id="err-email" className="field-error">{errors.email}</p>
              : touched.email && form.email && <p className="field-ok">Valid email</p>}
          </div>

          {/* ── Phone ── */}
          <div className="field">
            <label htmlFor="phone">Phone Number <span aria-hidden="true">*</span></label>
            <input
              id="phone" name="phone" value={form.phone}
              onChange={onChange} onBlur={onBlur}
              placeholder="e.g. +91 98765 43210"
              aria-required="true"
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? 'err-phone' : undefined}
            />
            {errors.phone
              ? <p id="err-phone" className="field-error">{errors.phone}</p>
              : touched.phone && form.phone && <p className="field-ok">Valid number</p>}
          </div>

          {/* ── Department ── */}
          <div className="field">
            <label htmlFor="department">Department <span aria-hidden="true">*</span></label>
            <input
              id="department" name="department"
              list="department-options" value={form.department}
              onChange={onChange} onBlur={onBlur}
              placeholder="Choose or type a department"
              aria-required="true"
              aria-invalid={Boolean(errors.department)}
              aria-describedby={errors.department ? 'err-dept' : undefined}
            />
            <datalist id="department-options">
              {depts.map((d) => <option key={d} value={d} />)}
            </datalist>
            {errors.department
              ? <p id="err-dept" className="field-error">{errors.department}</p>
              : touched.department && form.department && <p className="field-ok">Department set</p>}
          </div>

          {/* ── Designation ── */}
          <div className="field">
            <label htmlFor="designation">Designation <span aria-hidden="true">*</span></label>
            <input
              id="designation" name="designation" value={form.designation}
              onChange={onChange} onBlur={onBlur}
              placeholder="e.g. Frontend Developer"
              aria-required="true"
              aria-invalid={Boolean(errors.designation)}
              aria-describedby={errors.designation ? 'err-desig' : undefined}
            />
            {errors.designation
              ? <p id="err-desig" className="field-error">{errors.designation}</p>
              : touched.designation && form.designation && <p className="field-ok">Designation set</p>}
          </div>

          {/* ── Joining Date ── */}
          <div className="field">
            <label htmlFor="joiningDate">Joining Date <span aria-hidden="true">*</span></label>
            <input
              id="joiningDate" name="joiningDate" type="date"
              max={today()} value={form.joiningDate}
              onChange={onChange} onBlur={onBlur}
              aria-required="true"
              aria-invalid={Boolean(errors.joiningDate)}
              aria-describedby={errors.joiningDate ? 'err-date' : undefined}
            />
            {errors.joiningDate
              ? <p id="err-date" className="field-error">{errors.joiningDate}</p>
              : touched.joiningDate && form.joiningDate && <p className="field-ok">Valid date</p>}
          </div>

        </div>{/* /form-grid */}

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
