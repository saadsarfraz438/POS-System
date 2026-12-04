import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Grid2x2,
  List,
  Minus,
  Plus,
  Printer,
  Receipt,
  RefreshCw,
  Search,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import Swal from 'sweetalert2';
import SectionCard from '../components/SectionCard.jsx';
import ProductImage from '../components/ProductImage.jsx';
import ReceiptPreviewModal from '../components/ReceiptPreviewModal.jsx';
import { EmptyCartCharacter } from '../components/BrandGraphics.jsx';
import { getProducts, getSalespersons, createSale, getCurrentUser } from '../services/api.js';
import { getStoredSession, getStoredSettings } from '../lib/auth.ts';
import { formatCurrency } from '../lib/theme.ts';
import { buildReceiptHtml, buildReceiptText } from '../lib/receipt.ts';

const getTodayDateValue = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = `${now.getMonth() + 1}`.padStart(2, '0');
  const day = `${now.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const today = getTodayDateValue();

const addNotification = (message) => {
  if (typeof window === 'undefined') return;
  const stored = JSON.parse(window.localStorage.getItem('lumensoft-notifications') || '[]');
  const next = [{ id: Date.now(), message, createdAt: new Date().toISOString() }, ...stored].slice(0, 8);
  window.localStorage.setItem('lumensoft-notifications', JSON.stringify(next));
  window.dispatchEvent(new Event('lumensoft:notifications'));
};

export default function PosPage() {
  const session = getStoredSession();
  const isAdmin = session?.role === 'admin';
  const searchInputRef = useRef(null);

  const [products, setProducts] = useState([]);
  const [salespersons, setSalespersons] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [selectedSalesperson, setSelectedSalesperson] = useState(String(session?.salespersonId || ''));
  const [currentUser, setCurrentUser] = useState(session || null);
  const [invoiceNo, setInvoiceNo] = useState(`INV-${Date.now().toString().slice(-5)}`);
  const [saleDate, setSaleDate] = useState(today);
  const [selectedItems, setSelectedItems] = useState([]);
  const [cashTendered, setCashTendered] = useState('');
  const [saving, setSaving] = useState(false);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [settings, setSettings] = useState(getStoredSettings);

  const isActiveStatus = (status) => String(status || '').trim().toLowerCase() === 'active';
  const currency = settings.currency || 'Rs';

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        const [productsRes, meRes] = await Promise.all([getProducts(), getCurrentUser()]);
        setProducts(productsRes.data || []);
        setCurrentUser(meRes.data || session || null);

        if (isAdmin) {
          const salespersonsRes = await getSalespersons();
          setSalespersons(salespersonsRes.data || []);
        } else if (meRes.data?.salespersonId) {
          setSalespersons([
            {
              id: meRes.data.salespersonId,
              name: meRes.data.displayName,
              email: meRes.data.email,
              status: 'Active',
            },
          ]);
          setSelectedSalesperson(String(meRes.data.salespersonId));
        }
      } catch (error) {
        console.error(error);
      }
    };

    load();
    const syncSettings = () => setSettings(getStoredSettings());
    window.addEventListener('storage', syncSettings);
    window.addEventListener('lumensoft:settings', syncSettings);
    return () => {
      window.removeEventListener('storage', syncSettings);
      window.removeEventListener('lumensoft:settings', syncSettings);
    };
  }, [isAdmin]);

  const activeProducts = useMemo(() => products.filter((product) => isActiveStatus(product.status)), [products]);
  const activeSalespersons = useMemo(() => salespersons.filter((person) => isActiveStatus(person.status)), [salespersons]);

  const activeSalespersonName = useMemo(() => {
    if (isAdmin) {
      return activeSalespersons.find((person) => String(person.id) === String(selectedSalesperson))?.name || '';
    }
    return currentUser?.displayName || currentUser?.email || '';
  }, [activeSalespersons, currentUser, isAdmin, selectedSalesperson]);

  const filteredProducts = useMemo(() => {
    if (!searchTerm.trim()) return activeProducts.slice(0, 12);
    const q = searchTerm.toLowerCase();
    return activeProducts
      .filter((product) => `${product.code} ${product.name}`.toLowerCase().includes(q))
      .slice(0, 12);
  }, [activeProducts, searchTerm]);

  useEffect(() => {
    if (isAdmin && selectedSalesperson && !activeSalespersons.some((person) => String(person.id) === String(selectedSalesperson))) {
      setSelectedSalesperson('');
    }
  }, [activeSalespersons, isAdmin, selectedSalesperson]);

  useEffect(() => {
    if (selectedItems.length === 0) return;
    const activeProductIds = new Set(activeProducts.map((product) => String(product.id)));
    setSelectedItems((current) => current.filter((item) => activeProductIds.has(String(item.id))));
  }, [activeProducts, selectedItems.length]);

  const lineDiscount = (item) => {
    const lineSubtotal = item.retailPrice * item.qty;
    if (item.discountType === 'cash') {
      return Math.min(Math.max(Number(item.discountValue || 0), 0), lineSubtotal);
    }
    const percentage = Math.min(Math.max(Number(item.discountValue || 0), 0), 100);
    return lineSubtotal * (percentage / 100);
  };

  const addItem = (product) => {
    const existing = selectedItems.find((item) => item.id === product.id);
    const defaultDiscountType = settings.discountMode === 'cash' ? 'cash' : 'percentage';

    if (existing) {
      setSelectedItems((current) => current.map((item) => (item.id === product.id ? { ...item, qty: item.qty + 1 } : item)));
    } else {
      setSelectedItems((current) => [
        ...current,
        {
          id: product.id,
          code: product.code,
          name: product.name,
          imageUrl: product.imageUrl,
          retailPrice: Number(product.retailPrice || 0),
          qty: 1,
          discountType: defaultDiscountType,
          discountValue: 0,
        },
      ]);
    }
  };

  const removeItem = (id) => {
    setSelectedItems((current) => current.filter((item) => item.id !== id));
  };

  const updateItem = (id, field, value) => {
    if (field === 'qty') {
      const numericValue = Number(value);
      if (numericValue <= 0) {
        removeItem(id);
        return;
      }
    }

    setSelectedItems((current) =>
      current.flatMap((item) => {
        if (item.id !== id) return [item];
        if (field === 'qty') return [{ ...item, qty: Number(value) }];
        if (field === 'discountType') return [{ ...item, discountType: value }];
        if (field === 'discountValue') return [{ ...item, discountValue: Math.max(0, Number(value || 0)) }];
        return [{ ...item, [field]: Number(value) }];
      })
    );
  };

  const subtotal = selectedItems.reduce((sum, item) => sum + item.retailPrice * item.qty, 0);
  const discount = selectedItems.reduce((sum, item) => sum + lineDiscount(item), 0);
  const taxRate = Number(settings.taxRate || 0);
  const taxAmount = subtotal * (taxRate / 100);
  const grandTotal = Math.max(0, subtotal + taxAmount - discount);
  const discountEnabled = settings.discountEnabled !== false;
  const totalUnits = selectedItems.reduce((sum, item) => sum + item.qty, 0);
  const tenderedNumber = Number(cashTendered || 0);
  const changeDue = Math.max(0, tenderedNumber - grandTotal);

  const buildCurrentReceiptPayload = () => {
    const salespersonName = activeSalespersonName || 'N/A';
    const receiptDateTime = new Date().toLocaleString();
    const formatDiscount = (item) =>
      item.discountType === 'cash'
        ? `${currency} ${Number(item.discountValue || 0).toLocaleString()}`
        : `${Number(item.discountValue || 0).toLocaleString()}%`;

    return {
      companyName: settings.companyName || 'Lumensoft POS',
      invoiceNo,
      salespersonName,
      receiptDateTime,
      currency,
      items: selectedItems.map((item) => {
        const itemDiscount = lineDiscount(item);
        return {
          name: item.name,
          qty: item.qty,
          unitPrice: item.retailPrice,
          discountLabel: formatDiscount(item),
          lineTotal: item.retailPrice * item.qty - itemDiscount,
        };
      }),
      subtotal,
      taxRate,
      taxAmount,
      discount,
      grandTotal,
    };
  };

  const saveSale = async () => {
    if ((isAdmin && !selectedSalesperson) || selectedItems.length === 0) {
      Swal.fire('Validation', 'Choose a salesperson and add at least one product.', 'warning');
      return;
    }

    if (!isAdmin && !currentUser?.salespersonId) {
      Swal.fire('Validation', 'Your salesperson profile was not loaded correctly. Please log in again.', 'warning');
      return;
    }

    const salesperson = isAdmin
      ? activeSalespersons.find((item) => String(item.id) === String(selectedSalesperson))
      : { id: currentUser?.salespersonId, name: currentUser?.displayName || currentUser?.email || 'Salesperson' };
    if (!salesperson) {
      Swal.fire('Validation', 'Please choose an active salesperson.', 'warning');
      return;
    }

    const selectedProductIds = new Set(activeProducts.map((product) => String(product.id)));
    if (selectedItems.some((item) => !selectedProductIds.has(String(item.id)))) {
      Swal.fire('Validation', 'One or more selected products are no longer active.', 'warning');
      return;
    }

    if (selectedItems.some((item) => Number(item.qty) <= 0)) {
      Swal.fire('Validation', 'Each product quantity must be greater than zero.', 'warning');
      return;
    }

    const invalidDiscounts = selectedItems.some((item) => {
      const amount = Number(item.discountValue || 0);
      const lineSubtotal = item.retailPrice * item.qty;
      return item.discountType === 'cash' ? amount < 0 || amount > lineSubtotal : amount < 0 || amount > 100;
    });
    if (invalidDiscounts) {
      Swal.fire('Validation', 'Percentage discounts must be between 0 and 100, and cash discounts cannot exceed the line total.', 'warning');
      return;
    }

    const effectiveSaleDate = getTodayDateValue();
    if (saleDate !== effectiveSaleDate) {
      setSaleDate(effectiveSaleDate);
    }

    const salespersonName = salesperson.name || '';
    const payload = {
      invoiceNo: invoiceNo.trim(),
      saleDate: effectiveSaleDate,
      salespersonId: Number(isAdmin ? selectedSalesperson : currentUser?.salespersonId),
      salespersonName,
      grandTotal,
      items: selectedItems.map((item) => {
        const discountAmount = lineDiscount(item);
        return {
          productId: item.id,
          productName: item.name,
          quantity: item.qty,
          retailPrice: item.retailPrice,
          discount: discountAmount,
          total: item.retailPrice * item.qty - discountAmount,
        };
      }),
    };

    setSaving(true);
    try {
      await createSale(payload);
      addNotification(`${salespersonName || 'Salesperson'} completed invoice ${payload.invoiceNo}`);
      Swal.fire('Sale Completed!', `Invoice ${payload.invoiceNo} recorded successfully.`, 'success');
      setSelectedItems([]);
      setCashTendered('');
      if (isAdmin) setSelectedSalesperson('');
      setInvoiceNo(`INV-${Date.now().toString().slice(-5)}`);
      setSaleDate(today);
    } catch (error) {
      const message = error?.response?.data?.message || 'Something went wrong.';
      Swal.fire('Error', message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePrintReceipt = () => {
    const receiptPayload = buildCurrentReceiptPayload();
    const receiptText = buildReceiptText(receiptPayload);
    const receiptHtml = buildReceiptHtml(receiptPayload);

    const blob = new Blob([receiptText], { type: 'text/plain;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${invoiceNo || 'receipt'}.txt`;
    link.click();
    window.URL.revokeObjectURL(url);

    if (settings.printEnabled !== false) {
      const printWindow = window.open('', '_blank', 'width=600,height=800');
      if (printWindow) {
        printWindow.document.write(receiptHtml);
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
      }
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      {/* Terminal Control Bar */}
      <SectionCard>
        <div className="row g-3 align-items-end">
          <div className="col-12 col-md-3">
            <label className="form-label small fw-semibold">Salesperson</label>
            {isAdmin ? (
              <select className="form-select" value={selectedSalesperson} onChange={(e) => setSelectedSalesperson(e.target.value)}>
                <option value="">Choose salesperson</option>
                {activeSalespersons.map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.name}
                  </option>
                ))}
              </select>
            ) : (
              <div className="form-control d-flex align-items-center justify-content-between">
                <span className="text-truncate">{currentUser?.displayName || currentUser?.email || 'Salesperson'}</span>
                <span className="pill-badge pill-accent">Assigned</span>
              </div>
            )}
          </div>

          <div className="col-6 col-md-2">
            <label className="form-label small fw-semibold">Sale Date</label>
            <input className="form-control font-mono-num" type="date" value={saleDate} min={today} max={today} onChange={(e) => setSaleDate(e.target.value)} />
          </div>

          <div className="col-6 col-md-3">
            <label className="form-label small fw-semibold">Invoice Number</label>
            <div className="input-group">
              <input className="form-control font-mono-num fw-semibold" value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)} />
              <button
                type="button"
                className="input-group-text"
                title="Generate new invoice number"
                onClick={() => setInvoiceNo(`INV-${Date.now().toString().slice(-5)}`)}
                style={{ cursor: 'pointer' }}
              >
                <RefreshCw size={15} />
              </button>
            </div>
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">Search Catalog (Press /)</label>
            <div className="input-group">
              <span className="input-group-text">
                <Search size={16} />
              </span>
              <input
                ref={searchInputRef}
                className="form-control"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search SKU code or product name..."
              />
              {searchTerm ? (
                <button type="button" className="input-group-text" onClick={() => setSearchTerm('')} style={{ cursor: 'pointer' }}>
                  <X size={15} />
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </SectionCard>

      <div className="row g-4">
        {/* Catalog Grid / List */}
        <div className="col-12 col-xl-7">
          <SectionCard
            title="Product Catalog"
            subtitle={`${activeProducts.length} active items available for checkout`}
            action={
              <div className="btn-group" role="group" aria-label="View mode">
                <button
                  type="button"
                  className={`btn btn-sm ${viewMode === 'grid' ? 'btn-accent' : 'btn-soft'}`}
                  onClick={() => setViewMode('grid')}
                >
                  <Grid2x2 size={15} />
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${viewMode === 'list' ? 'btn-accent' : 'btn-soft'}`}
                  onClick={() => setViewMode('list')}
                >
                  <List size={15} />
                </button>
              </div>
            }
          >
            {filteredProducts.length === 0 ? (
              <div className="text-center text-muted py-5">No active products match your search.</div>
            ) : viewMode === 'grid' ? (
              <div className="row g-3">
                {filteredProducts.map((product) => {
                  const cartEntry = selectedItems.find((item) => item.id === product.id);
                  return (
                    <div className="col-12 col-sm-6 col-md-4" key={product.id}>
                      <div
                        className={`pos-product-tile ${cartEntry ? 'in-cart' : ''}`}
                        onClick={() => addItem(product)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            addItem(product);
                          }
                        }}
                      >
                        <div className="pos-product-thumb">
                          <ProductImage src={product.imageUrl} alt={product.name} code={product.code} fill />
                          <span
                            className="badge position-absolute top-0 start-0 m-2 font-mono-num"
                            style={{ background: 'rgba(15, 23, 42, 0.78)', color: '#fff' }}
                          >
                            {product.code}
                          </span>
                          {cartEntry ? (
                            <span
                              className="badge rounded-pill position-absolute top-0 end-0 m-2 font-mono-num"
                              style={{ background: 'var(--accent)', color: 'var(--accent-contrast)' }}
                            >
                              ×{cartEntry.qty}
                            </span>
                          ) : null}
                        </div>
                        <div className="p-3 d-flex flex-column flex-fill justify-content-between gap-2">
                          <div className="fw-bold lh-sm">{product.name}</div>
                          <div className="d-flex justify-content-between align-items-center mt-1">
                            <span className="font-mono-num fw-bold" style={{ color: 'var(--accent)' }}>
                              {formatCurrency(product.retailPrice, currency)}
                            </span>
                            <span className="pill-badge pill-accent">
                              <Plus size={13} /> Add
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="d-flex flex-column gap-2">
                {filteredProducts.map((product) => {
                  const cartEntry = selectedItems.find((item) => item.id === product.id);
                  return (
                    <div
                      key={product.id}
                      className="d-flex align-items-center justify-content-between p-2 rounded-4 border hover-card"
                      style={{ cursor: 'pointer' }}
                      onClick={() => addItem(product)}
                    >
                      <div className="d-flex align-items-center gap-3 min-w-0">
                        <ProductImage src={product.imageUrl} alt={product.name} code={product.code} size={46} />
                        <div className="min-w-0">
                          <div className="fw-bold text-truncate">{product.name}</div>
                          <small className="text-muted font-mono-num">{product.code}</small>
                        </div>
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        {cartEntry ? <span className="pill-badge pill-success font-mono-num">In cart: {cartEntry.qty}</span> : null}
                        <span className="font-mono-num fw-bold">{formatCurrency(product.retailPrice, currency)}</span>
                        <button type="button" className="btn btn-sm btn-accent px-2 py-1">
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </SectionCard>
        </div>

        {/* Sticky Checkout Register */}
        <div className="col-12 col-xl-5">
          <div className="pos-sticky-cart">
            <SectionCard
              title="Checkout Register"
              subtitle={totalUnits > 0 ? `${totalUnits} unit(s) across ${selectedItems.length} line(s)` : 'Tap a product to begin'}
              action={
                selectedItems.length > 0 ? (
                  <span className="pill-badge pill-accent font-mono-num">
                    <ShoppingBag size={13} /> {totalUnits}
                  </span>
                ) : null
              }
            >
              {selectedItems.length === 0 ? (
                <div className="text-center py-4">
                  <EmptyCartCharacter size={148} />
                  <h6 className="fw-bold mt-2 mb-1">Register Ready</h6>
                  <p className="text-muted small mb-0">Select products from the catalog to build this invoice.</p>
                </div>
              ) : (
                <div className="d-flex flex-column gap-2" style={{ maxHeight: 340, overflowY: 'auto' }}>
                  {selectedItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-2 p-md-3 rounded-4 border"
                      style={{ background: 'var(--surface-muted)', borderColor: 'var(--border-color)' }}
                    >
                      <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                        <div className="min-w-0">
                          <div className="fw-bold text-truncate">{item.name}</div>
                          <small className="text-muted font-mono-num">
                            {formatCurrency(item.retailPrice, currency)} each
                          </small>
                        </div>
                        <div className="d-flex align-items-center gap-2">
                          <span className="font-mono-num fw-bold">
                            {formatCurrency(item.retailPrice * item.qty - lineDiscount(item), currency)}
                          </span>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger rounded-3 p-1"
                            onClick={() => removeItem(item.id)}
                            aria-label="Remove item"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
                        <div className="d-flex align-items-center gap-1">
                          <button
                            type="button"
                            className="btn btn-sm btn-soft px-2 py-1"
                            onClick={() => updateItem(item.id, 'qty', item.qty - 1)}
                          >
                            <Minus size={13} />
                          </button>
                          <input
                            type="number"
                            min="1"
                            className="form-control form-control-sm text-center font-mono-num"
                            style={{ width: 58 }}
                            value={item.qty}
                            onChange={(e) => updateItem(item.id, 'qty', e.target.value)}
                          />
                          <button
                            type="button"
                            className="btn btn-sm btn-soft px-2 py-1"
                            onClick={() => updateItem(item.id, 'qty', item.qty + 1)}
                          >
                            <Plus size={13} />
                          </button>
                        </div>

                        {discountEnabled ? (
                          <div className="d-flex align-items-center gap-1">
                            <select
                              className="form-select form-select-sm w-auto"
                              value={item.discountType || settings.discountMode || 'percentage'}
                              onChange={(e) => updateItem(item.id, 'discountType', e.target.value)}
                            >
                              <option value="percentage">%</option>
                              <option value="cash">{currency}</option>
                            </select>
                            <input
                              type="number"
                              min="0"
                              step={item.discountType === 'cash' ? '0.01' : '1'}
                              className="form-control form-control-sm font-mono-num"
                              style={{ width: 76 }}
                              value={item.discountValue || 0}
                              onChange={(e) => updateItem(item.id, 'discountValue', e.target.value)}
                            />
                          </div>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Totals Summary */}
              <div className="border-top pt-3 mt-3 d-flex flex-column gap-1" style={{ borderColor: 'var(--border-color)' }}>
                <div className="d-flex justify-content-between small">
                  <span className="text-muted">Subtotal</span>
                  <strong className="font-mono-num">{formatCurrency(subtotal, currency)}</strong>
                </div>
                <div className="d-flex justify-content-between small">
                  <span className="text-muted">Tax ({taxRate}%)</span>
                  <strong className="font-mono-num">{formatCurrency(taxAmount, currency)}</strong>
                </div>
                <div className="d-flex justify-content-between small">
                  <span className="text-muted">Total Discount</span>
                  <strong className="font-mono-num" style={{ color: 'var(--danger-color)' }}>
                    -{formatCurrency(discount, currency)}
                  </strong>
                </div>
                <div
                  className="d-flex justify-content-between align-items-center p-3 rounded-4 mt-2"
                  style={{ background: 'var(--accent-soft)', border: '1px solid var(--border-strong)' }}
                >
                  <span className="fw-bold">Grand Total</span>
                  <span className="fs-4 fw-bold font-mono-num" style={{ color: 'var(--accent)' }}>
                    {formatCurrency(grandTotal, currency)}
                  </span>
                </div>
              </div>

              {/* Cash Tendered Helper */}
              {selectedItems.length > 0 ? (
                <div className="mt-3 p-2 rounded-4 border d-flex align-items-center justify-content-between gap-2" style={{ borderColor: 'var(--border-color)' }}>
                  <div className="d-flex align-items-center gap-2 flex-fill">
                    <span className="small text-muted text-nowrap">Cash Tendered:</span>
                    <input
                      type="number"
                      min="0"
                      className="form-control form-control-sm font-mono-num"
                      placeholder="0"
                      value={cashTendered}
                      onChange={(e) => setCashTendered(e.target.value)}
                    />
                  </div>
                  <div className="text-end text-nowrap">
                    <small className="text-muted d-block" style={{ fontSize: '0.68rem' }}>Change</small>
                    <strong className="font-mono-num small" style={{ color: 'var(--success-color)' }}>
                      {formatCurrency(changeDue, currency)}
                    </strong>
                  </div>
                </div>
              ) : null}

              {/* Action Buttons */}
              <div className="d-grid gap-2 mt-3">
                <button
                  type="button"
                  className="btn-accent py-2 d-flex align-items-center justify-content-center gap-2"
                  onClick={saveSale}
                  disabled={saving || selectedItems.length === 0}
                >
                  <CheckCircle2 size={18} />
                  <span>{saving ? 'Recording Sale...' : 'Complete & Save Sale'}</span>
                </button>
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-soft flex-fill py-2 d-flex align-items-center justify-content-center gap-1"
                    onClick={() => setReceiptOpen(true)}
                    disabled={selectedItems.length === 0}
                  >
                    <Receipt size={15} /> Preview
                  </button>
                  <button
                    type="button"
                    className="btn btn-soft flex-fill py-2 d-flex align-items-center justify-content-center gap-1"
                    onClick={handlePrintReceipt}
                    disabled={selectedItems.length === 0}
                  >
                    <Printer size={15} /> Print
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-danger rounded-3 px-3"
                    onClick={() => {
                      setSelectedItems([]);
                      setCashTendered('');
                    }}
                    disabled={selectedItems.length === 0}
                  >
                    Clear
                  </button>
                </div>
              </div>
            </SectionCard>
          </div>
        </div>
      </div>

      <ReceiptPreviewModal
        open={receiptOpen}
        onClose={() => setReceiptOpen(false)}
        payload={receiptOpen ? buildCurrentReceiptPayload() : null}
        printEnabled={settings.printEnabled !== false}
      />
    </div>
  );
}
