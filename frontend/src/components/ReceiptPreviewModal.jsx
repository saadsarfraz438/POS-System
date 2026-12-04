import { Download, Printer, Receipt, X } from 'lucide-react';
import { buildReceiptHtml, buildReceiptText } from '../lib/receipt.ts';
import { formatCurrency } from '../lib/theme.ts';

export default function ReceiptPreviewModal({ open, onClose, payload, printEnabled = true }) {
  if (!open || !payload) return null;

  const currency = payload.currency || 'Rs';

  const handleDownloadText = () => {
    const receiptText = buildReceiptText(payload);
    const blob = new Blob([receiptText], { type: 'text/plain;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${payload.invoiceNo || 'receipt'}.txt`;
    link.click();
    window.URL.revokeObjectURL(url);
  };

  const handlePrintWindow = () => {
    const receiptHtml = buildReceiptHtml(payload);
    const printWindow = window.open('', '_blank', 'width=640,height=820');
    if (printWindow) {
      printWindow.document.write(receiptHtml);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
    }
  };

  return (
    <div className="modal-backdrop-custom" onClick={onClose}>
      <div className="modal-panel-custom p-4 animate-fade-up" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div className="d-flex align-items-center gap-2">
            <Receipt size={20} style={{ color: 'var(--accent)' }} />
            <h5 className="mb-0">Thermal Receipt Preview</h5>
          </div>
          <button type="button" className="icon-btn-glass" onClick={onClose} aria-label="Close receipt preview">
            <X size={16} />
          </button>
        </div>

        <div className="receipt-paper-ui">
          <div className="text-center">
            <div className="fw-bold fs-5 text-uppercase" style={{ letterSpacing: '0.08em' }}>
              {payload.companyName}
            </div>
            <div className="small text-secondary">OFFICIAL CUSTOMER RECEIPT</div>
          </div>

          <div className="receipt-divider" />

          <div className="small" style={{ lineHeight: 1.7 }}>
            <div className="d-flex justify-content-between">
              <span className="text-secondary">Invoice</span>
              <strong>{payload.invoiceNo}</strong>
            </div>
            <div className="d-flex justify-content-between">
              <span className="text-secondary">Cashier</span>
              <span>{payload.salespersonName}</span>
            </div>
            <div className="d-flex justify-content-between">
              <span className="text-secondary">Date</span>
              <span>{payload.receiptDateTime}</span>
            </div>
          </div>

          <div className="receipt-divider" />

          <div className="d-flex flex-column gap-2 small">
            {payload.items.map((item, idx) => (
              <div key={`${item.name}-${idx}`}>
                <div className="d-flex justify-content-between fw-semibold">
                  <span>{item.name}</span>
                  <span>{formatCurrency(item.lineTotal, currency)}</span>
                </div>
                <div className="d-flex justify-content-between text-secondary" style={{ fontSize: '0.75rem' }}>
                  <span>
                    {item.qty} × {formatCurrency(item.unitPrice, currency)}
                  </span>
                  <span>Disc: {item.discountLabel}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="receipt-divider" />

          <div className="small" style={{ lineHeight: 1.75 }}>
            <div className="d-flex justify-content-between">
              <span>Subtotal</span>
              <span>{formatCurrency(payload.subtotal, currency)}</span>
            </div>
            <div className="d-flex justify-content-between">
              <span>Tax ({payload.taxRate}%)</span>
              <span>{formatCurrency(payload.taxAmount, currency)}</span>
            </div>
            <div className="d-flex justify-content-between">
              <span>Discount</span>
              <span>-{formatCurrency(payload.discount, currency)}</span>
            </div>
            <div className="d-flex justify-content-between fs-6 fw-bold border-top pt-2 mt-2">
              <span>GRAND TOTAL</span>
              <span>{formatCurrency(payload.grandTotal, currency)}</span>
            </div>
          </div>

          <div className="receipt-divider" />
          <div className="text-center small fw-semibold" style={{ letterSpacing: '0.18em' }}>
            THANK YOU FOR SHOPPING
          </div>
        </div>

        <div className="d-flex gap-2 mt-4">
          <button type="button" className="btn-soft flex-fill py-2 d-flex align-items-center justify-content-center gap-2" onClick={handleDownloadText}>
            <Download size={16} /> Save .TXT
          </button>
          {printEnabled ? (
            <button type="button" className="btn-accent flex-fill py-2 d-flex align-items-center justify-content-center gap-2" onClick={handlePrintWindow}>
              <Printer size={16} /> Print Receipt
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
