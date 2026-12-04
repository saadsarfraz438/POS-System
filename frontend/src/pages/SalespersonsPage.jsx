import { useEffect, useMemo, useState } from 'react';
import { Grid2x2, List, Mail, MapPin, Pencil, Phone, Search, Trash2, UserCheck, Users, UserX } from 'lucide-react';
import Swal from 'sweetalert2';
import FormField from '../components/FormField.jsx';
import SectionCard from '../components/SectionCard.jsx';
import { CharacterAvatar, TeamCharacterBadge } from '../components/BrandGraphics.jsx';
import { getSalespersons, createSalesperson, updateSalesperson, deleteSalesperson } from '../services/api.js';

const initialPayload = {
  code: '',
  name: '',
  phone: '',
  email: '',
  address: '',
  password: '',
  status: 'Active',
};

const getErrorMessage = (error) => error?.response?.data?.message || 'Something went wrong.';

export default function SalespersonsPage() {
  const [salespersons, setSalespersons] = useState([]);
  const [form, setForm] = useState(initialPayload);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('table');
  const [loading, setLoading] = useState(true);

  const loadSalespersons = async () => {
    try {
      const res = await getSalespersons();
      setSalespersons(res.data || []);
    } catch (error) {
      console.error('Failed to load salespersons', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSalespersons();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const payload = {
      ...form,
      code: form.code.trim(),
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
      password: form.password.trim(),
    };

    if (!editingId && !payload.password) {
      Swal.fire('Validation', 'Please set a password for the new salesperson.', 'warning');
      return;
    }

    if (!payload.code || !payload.name || !payload.phone || !payload.email || !payload.address) {
      Swal.fire('Validation', 'Please fill all required fields including address.', 'warning');
      return;
    }

    if (!payload.password) {
      delete payload.password;
    }

    try {
      if (editingId) {
        await updateSalesperson(editingId, payload);
        Swal.fire('Updated', 'Salesperson updated successfully.', 'success');
      } else {
        await createSalesperson(payload);
        Swal.fire('Saved', 'Salesperson saved successfully.', 'success');
      }
      setForm(initialPayload);
      setEditingId(null);
      loadSalespersons();
    } catch (error) {
      Swal.fire('Error', getErrorMessage(error), 'error');
    }
  };

  const handleEdit = (salesperson) => {
    setForm({
      code: salesperson.code,
      name: salesperson.name,
      phone: salesperson.phone,
      email: salesperson.email,
      address: salesperson.address || '',
      password: '',
      status: salesperson.status || 'Active',
    });
    setEditingId(salesperson.id);
  };

  const handleDelete = async (id) => {
    const confirmed = await Swal.fire({
      title: 'Are you sure?',
      text: 'This action will delete the salesperson.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
    });

    if (!confirmed.isConfirmed) return;

    try {
      await deleteSalesperson(id);
      Swal.fire('Deleted', 'Salesperson deleted successfully.', 'success');
      loadSalespersons();
    } catch (error) {
      Swal.fire('Error', getErrorMessage(error), 'error');
    }
  };

  const stats = useMemo(() => {
    const active = salespersons.filter((s) => String(s.status).toLowerCase() === 'active').length;
    return {
      total: salespersons.length,
      active,
      inactive: salespersons.length - active,
    };
  }, [salespersons]);

  const filtered = useMemo(
    () =>
      salespersons.filter((salesperson) =>
        `${salesperson.code} ${salesperson.name} ${salesperson.email}`.toLowerCase().includes(search.toLowerCase())
      ),
    [salespersons, search]
  );

  return (
    <div className="d-flex flex-column gap-4">
      {/* Team Summary Strip */}
      <div className="row g-3">
        {[
          { label: 'Total Cashiers', value: stats.total, icon: Users },
          { label: 'Active Accounts', value: stats.active, icon: UserCheck },
          { label: 'Inactive Accounts', value: stats.inactive, icon: UserX },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div className="col-12 col-md-4" key={stat.label}>
              <div className="kpi-bento-card d-flex align-items-center justify-content-between">
                <div>
                  <small className="text-muted d-block">{stat.label}</small>
                  <h4 className="mb-0 fw-bold font-mono-num">{stat.value}</h4>
                </div>
                <div className="kpi-icon-pill">
                  <Icon size={20} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="row g-4">
        <div className="col-12 col-xl-4">
          <SectionCard
            title={editingId ? 'Edit Cashier Profile' : 'Enroll Salesperson'}
            subtitle="Provision login access and staff metadata"
            action={<CharacterAvatar role="salesperson" size={40} />}
          >
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <FormField label="Salesperson Code" className="col-12">
                  <input
                    className="form-control font-mono-num"
                    placeholder="e.g. SP-003"
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    required
                  />
                </FormField>
                <FormField label="Salesperson Name" className="col-12">
                  <input
                    className="form-control"
                    placeholder="Full name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </FormField>
                <FormField label="Phone" className="col-6">
                  <input
                    className="form-control font-mono-num"
                    placeholder="0300..."
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    required
                  />
                </FormField>
                <FormField label="Email" className="col-6">
                  <input
                    type="email"
                    className="form-control"
                    placeholder="staff@lumensoft.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </FormField>
                <FormField
                  label="Portal Password"
                  hint={editingId ? 'Leave blank to keep the current password.' : 'Set the login password for this salesperson.'}
                  className="col-12"
                >
                  <input
                    type="password"
                    className="form-control"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                  />
                </FormField>
                <FormField label="Address" className="col-12">
                  <textarea
                    className="form-control"
                    rows="2"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                  />
                </FormField>
                <FormField label="Status" className="col-12">
                  <select className="form-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </FormField>
              </div>
              <div className="d-flex gap-2 mt-4">
                <button className="btn-accent flex-fill" type="submit">
                  {editingId ? 'Update Cashier' : 'Save Cashier'}
                </button>
                <button
                  className="btn btn-soft px-3"
                  type="button"
                  onClick={() => {
                    setForm(initialPayload);
                    setEditingId(null);
                  }}
                >
                  Clear
                </button>
              </div>
            </form>
          </SectionCard>
        </div>

        <div className="col-12 col-xl-8">
          <SectionCard
            title="Salesperson Directory"
            subtitle="Browse and maintain cashier credentials"
            action={
              <div className="d-flex align-items-center gap-2">
                <div className="input-group input-group-sm" style={{ maxWidth: 230 }}>
                  <span className="input-group-text">
                    <Search size={14} />
                  </span>
                  <input
                    className="form-control"
                    placeholder="Search team..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <div className="btn-group btn-group-sm">
                  <button
                    type="button"
                    className={`btn ${viewMode === 'table' ? 'btn-accent' : 'btn-soft'}`}
                    onClick={() => setViewMode('table')}
                  >
                    <List size={14} />
                  </button>
                  <button
                    type="button"
                    className={`btn ${viewMode === 'grid' ? 'btn-accent' : 'btn-soft'}`}
                    onClick={() => setViewMode('grid')}
                  >
                    <Grid2x2 size={14} />
                  </button>
                </div>
              </div>
            }
          >
            {loading ? (
              <div className="d-flex flex-column gap-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="skeleton-shimmer" style={{ height: 50 }} />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-5 text-muted">No salesperson records found.</div>
            ) : viewMode === 'table' ? (
              <div className="table-responsive">
                <table className="table table-striped table-hover align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Staff Member</th>
                      <th>Code</th>
                      <th>Contact</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((salesperson) => (
                      <tr key={salesperson.id}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <TeamCharacterBadge name={salesperson.name} size={38} />
                            <div>
                              <div className="fw-semibold">{salesperson.name}</div>
                              <small className="text-muted">{salesperson.address}</small>
                            </div>
                          </div>
                        </td>
                        <td className="font-mono-num">{salesperson.code}</td>
                        <td>
                          <div className="small">{salesperson.email}</div>
                          <small className="text-muted font-mono-num">{salesperson.phone}</small>
                        </td>
                        <td>
                          <span className={`pill-badge ${salesperson.status === 'Active' ? 'pill-success' : 'pill-warning'}`}>
                            {salesperson.status}
                          </span>
                        </td>
                        <td>
                          <div className="d-flex gap-1">
                            <button className="btn btn-soft btn-sm p-1 px-2" onClick={() => handleEdit(salesperson)}>
                              <Pencil size={14} />
                            </button>
                            <button className="btn btn-outline-danger btn-sm p-1 px-2" onClick={() => handleDelete(salesperson.id)}>
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="row g-3">
                {filtered.map((salesperson) => (
                  <div className="col-12 col-md-6" key={salesperson.id}>
                    <div className="hover-card rounded-4 p-3 h-100 d-flex flex-column justify-content-between gap-3">
                      <div className="d-flex justify-content-between align-items-start">
                        <div className="d-flex align-items-center gap-3">
                          <TeamCharacterBadge name={salesperson.name} size={46} />
                          <div>
                            <div className="fw-bold">{salesperson.name}</div>
                            <small className="text-muted font-mono-num">{salesperson.code}</small>
                          </div>
                        </div>
                        <span className={`pill-badge ${salesperson.status === 'Active' ? 'pill-success' : 'pill-warning'}`}>
                          {salesperson.status}
                        </span>
                      </div>
                      <div className="small d-flex flex-column gap-1 text-muted">
                        <span className="d-flex align-items-center gap-2">
                          <Mail size={13} /> {salesperson.email}
                        </span>
                        <span className="d-flex align-items-center gap-2 font-mono-num">
                          <Phone size={13} /> {salesperson.phone}
                        </span>
                        <span className="d-flex align-items-center gap-2">
                          <MapPin size={13} /> {salesperson.address}
                        </span>
                      </div>
                      <div className="d-flex gap-2 border-top pt-2" style={{ borderColor: 'var(--border-color)' }}>
                        <button className="btn btn-soft btn-sm flex-fill" onClick={() => handleEdit(salesperson)}>
                          <Pencil size={13} className="me-1" /> Edit
                        </button>
                        <button className="btn btn-outline-danger btn-sm px-3" onClick={() => handleDelete(salesperson.id)}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
