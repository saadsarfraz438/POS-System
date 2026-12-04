import { useEffect, useMemo, useState } from 'react';
import { Box, Eye, Grid2x2, List, Pencil, PlusCircle, Search, Tag, Trash2, TrendingUp, X } from 'lucide-react';
import Swal from 'sweetalert2';
import SectionCard from '../components/SectionCard.jsx';
import ProductImage from '../components/ProductImage.jsx';
import { getProducts, createProduct, updateProduct, deleteProduct } from '../services/api.js';
import { getStoredSettings } from '../lib/auth.ts';
import { formatCurrency } from '../lib/theme.ts';

const initialPayload = {
  code: '',
  name: '',
  costPrice: '',
  retailPrice: '',
  imageUrl: '',
  comment: '',
  status: 'Active',
};

const getErrorMessage = (error) => error?.response?.data?.message || 'Something went wrong.';

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(initialPayload);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [viewMode, setViewMode] = useState('table');
  const [inspectProduct, setInspectProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState(getStoredSettings);

  const currency = settings.currency || 'Rs';

  useEffect(() => {
    const sync = () => setSettings(getStoredSettings());
    window.addEventListener('lumensoft:settings', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('lumensoft:settings', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const loadProducts = async () => {
    try {
      const res = await getProducts();
      setProducts(res.data || []);
    } catch (error) {
      console.error('Failed to load products', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const payload = {
      ...form,
      code: form.code.trim(),
      name: form.name.trim(),
      costPrice: Number(form.costPrice),
      retailPrice: Number(form.retailPrice),
    };

    if (!payload.code || !payload.name || !Number.isFinite(payload.costPrice) || !Number.isFinite(payload.retailPrice)) {
      Swal.fire('Validation', 'Please fill all required fields.', 'warning');
      return;
    }

    if (payload.costPrice <= 0 || payload.retailPrice <= 0) {
      Swal.fire('Validation', 'Prices must be greater than zero.', 'warning');
      return;
    }

    if (payload.retailPrice <= payload.costPrice) {
      Swal.fire('Validation', 'Retail price must be greater than cost price.', 'warning');
      return;
    }

    try {
      if (editingId) {
        await updateProduct(editingId, payload);
        Swal.fire('Updated', 'Product updated successfully.', 'success');
      } else {
        await createProduct(payload);
        Swal.fire('Saved', 'Product saved successfully.', 'success');
      }
      setForm(initialPayload);
      setEditingId(null);
      loadProducts();
    } catch (error) {
      Swal.fire('Error', getErrorMessage(error), 'error');
    }
  };

  const handleEdit = (product) => {
    setForm({
      code: product.code,
      name: product.name,
      costPrice: product.costPrice,
      retailPrice: product.retailPrice,
      imageUrl: product.imageUrl || '',
      comment: product.comment || '',
      status: product.status || 'Active',
    });
    setEditingId(product.id);
    setInspectProduct(null);
  };

  const handleDelete = async (id) => {
    const confirmed = await Swal.fire({
      title: 'Are you sure?',
      text: 'This action will delete the product.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
    });

    if (!confirmed.isConfirmed) return;

    try {
      await deleteProduct(id);
      Swal.fire('Deleted', 'Product deleted successfully.', 'success');
      loadProducts();
    } catch (error) {
      Swal.fire('Error', getErrorMessage(error), 'error');
    }
  };

  const stats = useMemo(() => {
    const active = products.filter((p) => String(p.status).toLowerCase() === 'active').length;
    const avgMargin =
      products.length > 0
        ? Math.round(
            products.reduce((sum, p) => {
              const retail = Number(p.retailPrice || 0);
              const cost = Number(p.costPrice || 0);
              return sum + (retail > 0 ? ((retail - cost) / retail) * 100 : 0);
            }, 0) / products.length
          )
        : 0;
    const totalRetail = products.reduce((sum, p) => sum + Number(p.retailPrice || 0), 0);
    return { total: products.length, active, avgMargin, totalRetail };
  }, [products]);

  const filteredProducts = useMemo(
    () =>
      products.filter((product) => {
        const matchesSearch = `${product.code} ${product.name}`.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = statusFilter === 'All' || String(product.status).toLowerCase() === statusFilter.toLowerCase();
        return matchesSearch && matchesStatus;
      }),
    [products, search, statusFilter]
  );

  const formCost = Number(form.costPrice || 0);
  const formRetail = Number(form.retailPrice || 0);
  const formProfit = formRetail - formCost;
  const formMargin = formRetail > 0 ? Math.round((formProfit / formRetail) * 100) : 0;

  return (
    <div className="d-flex flex-column gap-4">
      {/* Inventory Bento Strip */}
      <div className="row g-3">
        {[
          { label: 'Catalog SKUs', value: stats.total, icon: Box },
          { label: 'Active Items', value: stats.active, icon: Tag },
          { label: 'Avg Profit Margin', value: `${stats.avgMargin}%`, icon: TrendingUp },
          { label: 'Unit Retail Sum', value: formatCurrency(stats.totalRetail, currency), icon: PlusCircle },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div className="col-6 col-lg-3" key={stat.label}>
              <div className="kpi-bento-card d-flex align-items-center justify-content-between gap-2">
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
        {/* Form Card */}
        <div className="col-12 col-xl-4">
          <SectionCard
            title={editingId ? 'Edit Product' : 'Create Product'}
            subtitle={editingId ? `Updating SKU ${form.code}` : 'Add a new item to your POS catalog'}
          >
            {/* Live Preview Strip */}
            <div
              className="p-2 rounded-4 border d-flex align-items-center gap-3 mb-3"
              style={{ background: 'var(--surface-muted)', borderColor: 'var(--border-color)' }}
            >
              <ProductImage src={form.imageUrl} alt={form.name || 'Preview'} code={form.code || 'SKU'} size={54} />
              <div className="min-w-0 flex-fill">
                <div className="fw-bold text-truncate">{form.name || 'Product Preview'}</div>
                <small className="text-muted font-mono-num d-block">{form.code || 'P-000'}</small>
                {formRetail > 0 ? (
                  <span className={`pill-badge mt-1 ${formProfit > 0 ? 'pill-success' : 'pill-danger'}`}>
                    Margin: {formMargin}% ({formatCurrency(formProfit, currency)})
                  </span>
                ) : null}
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label small fw-semibold">Product Code</label>
                  <input
                    className="form-control font-mono-num"
                    placeholder="e.g. P-004"
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    required
                  />
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold">Product Name</label>
                  <input
                    className="form-control"
                    placeholder="e.g. Mechanical Keyboard"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
                <div className="col-6">
                  <label className="form-label small fw-semibold">Cost Price ({currency})</label>
                  <input
                    type="number"
                    className="form-control font-mono-num"
                    value={form.costPrice}
                    onChange={(e) => setForm({ ...form, costPrice: e.target.value })}
                    required
                  />
                </div>
                <div className="col-6">
                  <label className="form-label small fw-semibold">Retail Price ({currency})</label>
                  <input
                    type="number"
                    className="form-control font-mono-num"
                    value={form.retailPrice}
                    onChange={(e) => setForm({ ...form, retailPrice: e.target.value })}
                    required
                  />
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold">Image URL</label>
                  <input
                    className="form-control"
                    placeholder="https://..."
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold">Comments</label>
                  <textarea
                    className="form-control"
                    rows="2"
                    value={form.comment}
                    onChange={(e) => setForm({ ...form, comment: e.target.value })}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold">Status</label>
                  <select className="form-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>
              <div className="d-flex gap-2 mt-4">
                <button className="btn-accent flex-fill" type="submit">
                  {editingId ? 'Update Product' : 'Save Product'}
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

        {/* Records Card */}
        <div className="col-12 col-xl-8">
          <SectionCard
            title="Product Inventory"
            subtitle="Inspect margins, filter availability, and edit SKUs"
            action={
              <div className="d-flex flex-wrap align-items-center gap-2">
                <select
                  className="form-select form-select-sm w-auto"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
                <div className="input-group input-group-sm" style={{ maxWidth: 220 }}>
                  <span className="input-group-text">
                    <Search size={14} />
                  </span>
                  <input
                    className="form-control"
                    placeholder="Search SKU or name..."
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
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="skeleton-shimmer" style={{ height: 52 }} />
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-5 text-muted">No product records found.</div>
            ) : viewMode === 'table' ? (
              <div className="table-responsive">
                <table className="table table-striped table-hover align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Code</th>
                      <th>Cost</th>
                      <th>Retail</th>
                      <th>Margin</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((product) => {
                      const profit = Number(product.retailPrice || 0) - Number(product.costPrice || 0);
                      const pct = product.retailPrice > 0 ? Math.round((profit / product.retailPrice) * 100) : 0;
                      return (
                        <tr key={product.id}>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <ProductImage src={product.imageUrl} alt={product.name} code={product.code} size={42} />
                              <span className="fw-semibold">{product.name}</span>
                            </div>
                          </td>
                          <td className="font-mono-num">{product.code}</td>
                          <td className="font-mono-num">{formatCurrency(product.costPrice, currency)}</td>
                          <td className="font-mono-num fw-semibold">{formatCurrency(product.retailPrice, currency)}</td>
                          <td>
                            <span className="pill-badge pill-success font-mono-num">{pct}%</span>
                          </td>
                          <td>
                            <span className={`pill-badge ${product.status === 'Active' ? 'pill-success' : 'pill-warning'}`}>
                              {product.status}
                            </span>
                          </td>
                          <td>
                            <div className="d-flex gap-1">
                              <button className="btn btn-soft btn-sm p-1 px-2" title="Edit" onClick={() => handleEdit(product)}>
                                <Pencil size={14} />
                              </button>
                              <button className="btn btn-soft btn-sm p-1 px-2" title="Inspect" onClick={() => setInspectProduct(product)}>
                                <Eye size={14} />
                              </button>
                              <button className="btn btn-outline-danger btn-sm p-1 px-2" title="Delete" onClick={() => handleDelete(product.id)}>
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="row g-3">
                {filteredProducts.map((product) => (
                  <div className="col-12 col-sm-6 col-md-4" key={product.id}>
                    <div className="hover-card rounded-4 overflow-hidden h-100 d-flex flex-column">
                      <div style={{ height: 130, position: 'relative' }}>
                        <ProductImage src={product.imageUrl} alt={product.name} code={product.code} fill />
                        <span
                          className={`pill-badge position-absolute top-0 end-0 m-2 ${
                            product.status === 'Active' ? 'pill-success' : 'pill-warning'
                          }`}
                        >
                          {product.status}
                        </span>
                      </div>
                      <div className="p-3 d-flex flex-column flex-fill justify-content-between">
                        <div>
                          <small className="text-muted font-mono-num">{product.code}</small>
                          <div className="fw-bold">{product.name}</div>
                        </div>
                        <div className="d-flex justify-content-between align-items-center mt-3">
                          <span className="font-mono-num fw-bold" style={{ color: 'var(--accent)' }}>
                            {formatCurrency(product.retailPrice, currency)}
                          </span>
                          <div className="d-flex gap-1">
                            <button className="btn btn-soft btn-sm p-1 px-2" onClick={() => setInspectProduct(product)}>
                              <Eye size={13} />
                            </button>
                            <button className="btn btn-soft btn-sm p-1 px-2" onClick={() => handleEdit(product)}>
                              <Pencil size={13} />
                            </button>
                            <button className="btn btn-outline-danger btn-sm p-1 px-2" onClick={() => handleDelete(product.id)}>
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </div>
      </div>

      {/* Product Detail Inspection Modal */}
      {inspectProduct ? (
        <div className="modal-backdrop-custom" onClick={() => setInspectProduct(null)}>
          <div className="modal-panel-custom p-4 animate-fade-up" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0 fw-bold">Product Specification</h5>
              <button type="button" className="icon-btn-glass" onClick={() => setInspectProduct(null)}>
                <X size={16} />
              </button>
            </div>
            <div className="rounded-4 overflow-hidden mb-3" style={{ height: 200 }}>
              <ProductImage src={inspectProduct.imageUrl} alt={inspectProduct.name} code={inspectProduct.code} fill />
            </div>
            <div className="d-flex justify-content-between align-items-start mb-2">
              <div>
                <span className="pill-badge pill-accent font-mono-num mb-1">{inspectProduct.code}</span>
                <h4 className="mb-0 fw-bold">{inspectProduct.name}</h4>
              </div>
              <span className={`pill-badge ${inspectProduct.status === 'Active' ? 'pill-success' : 'pill-warning'}`}>
                {inspectProduct.status}
              </span>
            </div>
            <p className="text-muted small mb-3">{inspectProduct.comment || 'No notes added for this SKU.'}</p>
            <div className="row g-2 mb-4">
              <div className="col-4">
                <div className="p-2 rounded-3 text-center" style={{ background: 'var(--surface-muted)' }}>
                  <small className="text-muted d-block">Cost</small>
                  <strong className="font-mono-num">{formatCurrency(inspectProduct.costPrice, currency)}</strong>
                </div>
              </div>
              <div className="col-4">
                <div className="p-2 rounded-3 text-center" style={{ background: 'var(--surface-muted)' }}>
                  <small className="text-muted d-block">Retail</small>
                  <strong className="font-mono-num">{formatCurrency(inspectProduct.retailPrice, currency)}</strong>
                </div>
              </div>
              <div className="col-4">
                <div className="p-2 rounded-3 text-center" style={{ background: 'var(--success-soft)' }}>
                  <small className="text-muted d-block">Profit</small>
                  <strong className="font-mono-num" style={{ color: 'var(--success-color)' }}>
                    {formatCurrency(Number(inspectProduct.retailPrice || 0) - Number(inspectProduct.costPrice || 0), currency)}
                  </strong>
                </div>
              </div>
            </div>
            <div className="d-flex gap-2">
              <button type="button" className="btn-accent flex-fill py-2" onClick={() => handleEdit(inspectProduct)}>
                <Pencil size={15} className="me-1" /> Edit Product
              </button>
              <button type="button" className="btn btn-soft px-3" onClick={() => setInspectProduct(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
