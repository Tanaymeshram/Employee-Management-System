import React from 'react';

export default function StatCard({ icon, label, value, hint, accent = 'accent-indigo' }) {
  return (
    <div className={`stat-card ${accent}`}>
      <span className="stat-icon" aria-hidden="true">{icon}</span>
      <div>
        <p className="stat-value">{value}</p>
        <p className="stat-label">{label}</p>
        {hint && <p className="stat-hint">{hint}</p>}
      </div>
    </div>
  );
}
