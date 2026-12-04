import { useEffect, useMemo, useState } from 'react';
import { Calendar, Download, FileText, Printer, Receipt, Search, Trash2, TrendingUp } from 'lucide-react';
import Swal from 'sweetalert2';
import SectionCard from '../components/SectionCard.jsx';
import ReceiptPreviewModal from '../components/ReceiptPreviewModal.jsx';
import { TeamCharacterBadge } from '../components/BrandGraphics.jsx';
import { getProducts, getSales, deleteSale } from '../services/api.js';
import { getStoredSettings } from '../lib/auth.ts';
import { formatCurrency } from '../lib/theme.ts';

export default function SalesRecordsPage() {
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [previewPayload, setPreviewPayload] = useState(null);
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

  const loadSales = async () => {
    try {
      const [salesRes, productsRes] = await Promise.all([getSales(), getProducts()]);
      setSales(salesRes.data || []);
      setProducts(productsRes.data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSales();
  }, []);

  const handleDelete = async (id) => {
    const confirmed = await Swal.fire({
      title: 'Are you sure?',
      text: 'The invoice will be removed.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Delete',
    });

    if (!confirmed.isConfirmed) return;

    try {
      await deleteSale(id);
      Swal.fire('Deleted', 'Invoice deleted successfully.', 'success');
      loadSales();
    } catch {
      Swal.fire('Error', 'Something went wrong.', 'error');
    }
  };

  const filtered = useMemo(
    () =>
      sales.filter((sale) => {
        const matchesQuery = `${sale.invoiceNo} ${sale.salespersonName || ''}`.toLowerCase().includes(search.toLowerCase());
        const saleIso = sale.saleDate ? new Date(sale.saleDate).toISOString().slice(0, 10) : '';
        const matchesDate = !dateFilter || saleIso === dateFilter;
        return matchesQuery && matchesDate;
      }),
    [sales, search, dateFilter]
  );

  const stats = useMemo(() => {
    const gross = filtered.reduce((sum, s) => sum + Number(s.grandTotal || 0), 0);
    const avg = filtered.length > 0 ? Math.round(gross / filtered.length) : 0;
    return { count: filtered.length, gross, avg };
  }, [filtered]);

  const openReceiptForSale = (sale) => {
    const items = (sale.items || []).map((item) => {
      const matched = products.find((p) => p.id === item.productId || p.code === item.productId);
      const qty = Number(item.quantity || 1);
      const unitPrice = Number(item.retailPrice || 0);
      const disc = Number(item.discount || 0);
      return {
        name: matched?.name || item.productName || item.productId || 'Item',
        qty,
        unitPrice,
        discountLabel: disc > 0 ? formatCurrency(disc, currency) : '0',
        lineTotal: Number(item.total || unitPrice * qty - disc),
      };
    });

    const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
    const discount = (sale.items || []).reduce((sum, i) => sum + Number(i.discount || 0), 0);
    const grandTotal = Number(sale.grandTotal || 0);
    const taxAmount = Math.max(0, grandTotal - (subtotal - discount));

    setPreviewPayload({
      companyName: settings.companyName || 'Lumensoft POS',
      invoiceNo: sale.invoiceNo,
      salespersonName: sale.salespersonName || 'N/A',
      receiptDateTime: new Date(sale.saleDate).toLocaleString(),
      currency,
      items: items.length > 0 ? items : [{ name: 'Order Total', qty: 1, unitPrice: grandTotal, discountLabel: '0', lineTotal: grandTotal }],
      subtotal: subtotal || grandTotal,
      taxRate: Number(settings.taxRate || 0),
      taxAmount,
      discount,
      grandTotal,
    });
  };

  const handleExportCsv = () => {
    const header = ['InvoiceNo', 'Date', 'Salesperson', 'Items', 'GrandTotal'];
    const rows = filtered.map((s) => [
      s.invoiceNo,
      new Date(s.saleDate).toISOString().slice(0, 10),
      `"${(s.salespersonName || 'N/A').replaceAll('"', '""')}"`,
      (s.items || []).length,
      Number(s.grandTotal || 0),
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sales-records-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div className="row g-3">
        {[
          { label: 'Filtered Invoices', value: stats.count, icon: FileText },
          { label: 'Total Volume', value: formatCurrency(stats.gross, currency), icon: Receipt },
          { label: 'Average Ticket', value: formatCurrency(stats.avg, currency), icon: TrendingUp },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div className="col-12 col-md-4" key={card.label}>
              <div className="kpi-bento-card d-flex align-items-center justify-content-between">
                <div>
                  <small className="text-muted d-block">{card.label}</small>
                  <h4 className="mb-0 fw-bold font-mono-num">{card.value}</h4>
                </div>
                <div className="kpi-icon-pill">
                  <Icon size={20} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <SectionCard
        title="Sales Ledger & Invoices"
        subtitle="Inspect completed orders, reprint receipts, or export CSV"
        action={
          <div className="d-flex flex-wrap align-items-center gap-2">
            <div className="input-group input-group-sm" style={{ width: 170 }}>
              <span className="input-group-text">
                <Calendar size={14} />
              </span>
              <input
                type="date"
                className="form-control font-mono-num"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              />
            </div>
            <div className="input-group input-group-sm" style={{ maxWidth: 230 }}>
              <span className="input-group-text">
                <Search size={14} />
              </span>
              <input
                className="form-control"
                placeholder="Search invoice or staff..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button type="button" className="btn btn-soft btn-sm d-flex align-items-center gap-1" onClick={handleExportCsv} disabled={filtered.length === 0}>
              <Download size={14} /> Export CSV
            </button>
          </div>
        }
      >
        {loading ? (
          <div className="d-flex flex-column gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton-shimmer" style={{ height: 48 }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-5 text-muted">No invoice records match your filter.</div>
        ) : (
          <div className="table-responsive">
            <table className="table table-striped table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Date</th>
                  <th>Salesperson</th>
                  <th>Line Items</th>
                  <th>Total</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((sale) => (
                  <tr key={sale.id}>
                    <td className="font-mono-num fw-bold">{sale.invoiceNo}</td>
                    <td className="small text-muted">{new Date(sale.saleDate).toLocaleDateString()}</td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <TeamCharacterBadge name={sale.salespersonName || 'Staff'} size={32} />
                        <span>{sale.salespersonName || 'N/A'}</span>
                      </div>
                    </td>
                    <td>
                      <span className="pill-badge pill-accent font-mono-num">{(sale.items || []).length} items</span>
                    </td>
                    <td className="font-mono-num fw-bold">{formatCurrency(sale.grandTotal, currency)}</td>
                    <td>
                      <div className="d-flex gap-1">
                        <button
                          type="button"
                          className="btn btn-soft btn-sm p-1 px-2"
                          title="Preview & Print Receipt"
                          onClick={() => openReceiptForSale(sale)}
                        >
                          <Printer size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm p-1 px-2"
                          title="Delete Invoice"
                          onClick={() => handleDelete(sale.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      <ReceiptPreviewModal
        open={Boolean(previewPayload)}
        onClose={() => setPreviewPayload(null)}
        payload={previewPayload}
        printEnabled={settings.printEnabled !== false}
      />
    </div>
  );
}
