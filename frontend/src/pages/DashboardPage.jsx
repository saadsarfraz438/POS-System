import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowUpRight,
  Box,
  CreditCard,
  HandCoins,
  Plus,
  ShoppingCart,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { getProducts, getSales, getSalespersons } from '../services/api.js';
import { getStoredSession, getStoredSettings } from '../lib/auth.ts';
import { formatCurrency, getThemeById, resolveThemeId } from '../lib/theme.ts';
import AnimatedCounter from '../components/AnimatedCounter.jsx';
import ProductImage from '../components/ProductImage.jsx';
import SectionCard from '../components/SectionCard.jsx';
import { StoreHeroIllustration, TeamCharacterBadge } from '../components/BrandGraphics.jsx';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

export default function DashboardPage() {
  const location = useLocation();
  const basePath = location.pathname.startsWith('/sales') ? '/sales' : '/admin';
  const session = getStoredSession('admin');

  const [products, setProducts] = useState([]);
  const [salespersons, setSalespersons] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState(getStoredSettings);

  useEffect(() => {
    const sync = () => setSettings(getStoredSettings());
    window.addEventListener('lumensoft:settings', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('lumensoft:settings', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        const [productsRes, salespersonsRes, salesRes] = await Promise.all([
          getProducts(),
          getSalespersons(),
          getSales(),
        ]);
        setProducts(productsRes.data || []);
        setSalespersons(salespersonsRes.data || []);
        setSales(salesRes.data || []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const activeTheme = getThemeById(resolveThemeId(settings));
  const currency = settings.currency || 'Rs';

  const summary = useMemo(() => {
    const revenue = (sales || []).reduce((sum, sale) => sum + Number(sale.grandTotal || 0), 0);
    const totalCost = (sales || []).reduce((sum, sale) => {
      const cost = (sale.items || []).reduce((itemTotal, item) => {
        const product = products.find((entry) => entry.id === item.productId);
        return itemTotal + Number(product?.costPrice || 0) * Number(item.quantity || 0);
      }, 0);
      return sum + cost;
    }, 0);
    const profit = revenue - totalCost;
    const marginPct = revenue > 0 ? Math.round((profit / revenue) * 100) : 0;

    return {
      products: products.length,
      activeProducts: products.filter((p) => String(p.status).toLowerCase() === 'active').length,
      salespersons: salespersons.length,
      salesToday: sales.filter((sale) => new Date(sale.saleDate).toDateString() === new Date().toDateString()).length,
      revenue,
      totalCost,
      profit,
      marginPct,
    };
  }, [products, salespersons, sales]);

  const recentSalesChartData = useMemo(() => {
    const grouped = new Map();
    [...sales]
      .sort((a, b) => new Date(a.saleDate).getTime() - new Date(b.saleDate).getTime())
      .forEach((sale) => {
        const label = new Date(sale.saleDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
        const saleCost = (sale.items || []).reduce((sum, item) => {
          const prod = products.find((p) => p.id === item.productId);
          return sum + Number(prod?.costPrice || 0) * Number(item.quantity || 0);
        }, 0);
        const rev = Number(sale.grandTotal || 0);
        const current = grouped.get(label) || { revenue: 0, profit: 0 };
        grouped.set(label, {
          revenue: current.revenue + rev,
          profit: current.profit + (rev - saleCost),
        });
      });

    const entries = Array.from(grouped.entries()).slice(-7);
    if (entries.length === 0) {
      return {
        labels: ['No Sales Yet'],
        datasets: [
          {
            label: 'Revenue',
            data: [0],
            backgroundColor: activeTheme.chartColors.primary,
            borderRadius: 10,
          },
        ],
      };
    }

    return {
      labels: entries.map(([label]) => label),
      datasets: [
        {
          label: `Revenue (${currency})`,
          data: entries.map(([, val]) => val.revenue),
          backgroundColor: activeTheme.chartColors.primary,
          borderRadius: 10,
          maxBarThickness: 34,
        },
        {
          label: `Net Profit (${currency})`,
          data: entries.map(([, val]) => val.profit),
          backgroundColor: activeTheme.chartColors.tertiary,
          borderRadius: 10,
          maxBarThickness: 34,
        },
      ],
    };
  }, [sales, products, activeTheme, currency]);

  const marginChartData = useMemo(
    () => ({
      labels: ['Net Profit', 'Product Cost'],
      datasets: [
        {
          data: [Math.max(0, summary.profit), Math.max(0, summary.totalCost || (summary.profit === 0 ? 1 : 0))],
          backgroundColor: [activeTheme.chartColors.tertiary, activeTheme.chartColors.secondary],
          borderWidth: 0,
          hoverOffset: 6,
        },
      ],
    }),
    [summary, activeTheme]
  );

  const chartOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: { color: activeTheme.chartColors.text, usePointStyle: true, boxWidth: 8 },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: activeTheme.chartColors.text },
        },
        y: {
          grid: { color: activeTheme.chartColors.grid },
          ticks: { color: activeTheme.chartColors.text },
        },
      },
    }),
    [activeTheme]
  );

  const kpiCards = [
    {
      title: 'Gross Revenue',
      value: summary.revenue,
      prefix: `${currency} `,
      sub: `${summary.marginPct}% avg margin`,
      icon: HandCoins,
      path: `${basePath}/sales-records`,
      featured: true,
    },
    {
      title: 'Total Products',
      value: summary.products,
      sub: `${summary.activeProducts} active SKUs`,
      icon: Box,
      path: `${basePath}/products`,
      featured: false,
    },
    {
      title: 'Team Salespersons',
      value: summary.salespersons,
      sub: 'Registered cashiers',
      icon: Users,
      path: `${basePath}/salespersons`,
      featured: false,
    },
    {
      title: "Today's Orders",
      value: summary.salesToday,
      sub: `${sales.length} lifetime invoices`,
      icon: CreditCard,
      path: `${basePath}/sales-records`,
      featured: false,
    },
  ];

  return (
    <div className="d-flex flex-column gap-4">
      {/* Executive Hero Banner */}
      <div className="hero-banner">
        <div className="row align-items-center g-4">
          <div className="col-12 col-lg-7 position-relative z-1">
            <span
              className="badge rounded-pill px-3 py-2 mb-3"
              style={{ background: 'rgba(255,255,255,0.16)', color: '#fff' }}
            >
              <Sparkles size={13} className="me-1" /> Executive Retail Pulse
            </span>
            <h2 className="fw-bold text-white mb-2">
              Welcome back, {session?.displayName || 'Commander'}
            </h2>
            <p className="mb-4" style={{ color: 'rgba(255,255,255,0.82)', maxWidth: 540 }}>
              Monitor live revenue velocity, stock margins, and cashier activity across {settings.companyName || 'Lumensoft POS'}.
            </p>
            <div className="d-flex flex-wrap gap-2">
              <Link to={`${basePath}/pos`} className="btn btn-light fw-semibold rounded-3 d-inline-flex align-items-center gap-2 px-3 py-2">
                <ShoppingCart size={16} /> Open POS Terminal
              </Link>
              <Link
                to={`${basePath}/products`}
                className="btn btn-outline-light fw-semibold rounded-3 d-inline-flex align-items-center gap-2 px-3 py-2"
              >
                <Plus size={16} /> Add Product
              </Link>
            </div>
          </div>
          <div className="col-lg-5 d-none d-lg-flex justify-content-end position-relative z-1">
            <div className="animate-float" style={{ maxWidth: 300 }}>
              <StoreHeroIllustration role="admin" />
            </div>
          </div>
        </div>
      </div>

      {/* 4 Bento KPI Cards */}
      <div className="row g-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div className="col-12 col-sm-6 col-xl-3" key={card.title}>
              <div className={`kpi-bento-card h-100 ${card.featured ? 'kpi-bento-featured' : ''}`}>
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div>
                    <div className={`small fw-semibold mb-1 ${card.featured ? 'text-white opacity-75' : 'text-muted'}`}>
                      {card.title}
                    </div>
                    <h3 className="mb-0 fw-bold">
                      <AnimatedCounter value={card.value} prefix={card.prefix || ''} />
                    </h3>
                  </div>
                  <div className="kpi-icon-pill">
                    <Icon size={22} />
                  </div>
                </div>
                <div className="d-flex justify-content-between align-items-center pt-2 border-top" style={{ borderColor: card.featured ? 'rgba(255,255,255,0.2)' : 'var(--border-color)' }}>
                  <small className={card.featured ? 'text-white opacity-75' : 'text-muted'}>{card.sub}</small>
                  <Link
                    to={card.path}
                    className={`text-decoration-none small fw-semibold d-inline-flex align-items-center gap-1 ${
                      card.featured ? 'text-white' : ''
                    }`}
                    style={!card.featured ? { color: 'var(--accent)' } : undefined}
                  >
                    Explore <ArrowUpRight size={14} />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts & Profit Overview */}
      {settings.showRecentSalesChart !== false ? (
        <div className="row g-4">
          <div className="col-12 col-xl-8">
            <SectionCard
              title="Revenue & Profit Trajectory"
              subtitle="Daily sales performance vs net profit"
              action={
                <span className="pill-badge pill-success">
                  <TrendingUp size={13} /> {summary.marginPct}% Margin
                </span>
              }
            >
              <div style={{ height: 270 }}>
                <Bar data={recentSalesChartData} options={chartOptions} />
              </div>
            </SectionCard>
          </div>

          <div className="col-12 col-xl-4">
            <SectionCard title="Profit Breakdown" subtitle="Revenue vs product cost ratio" className="h-100">
              <div style={{ height: 185 }} className="d-flex justify-content-center">
                <Doughnut
                  data={marginChartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '68%',
                    plugins: {
                      legend: {
                        position: 'bottom',
                        labels: { color: activeTheme.chartColors.text, usePointStyle: true, boxWidth: 8 },
                      },
                    },
                  }}
                />
              </div>
              <div className="mt-3 pt-3 border-top d-flex flex-column gap-2" style={{ borderColor: 'var(--border-color)' }}>
                <div className="d-flex justify-content-between small">
                  <span className="text-muted">Total Product Cost</span>
                  <strong className="font-mono-num">{formatCurrency(summary.totalCost, currency)}</strong>
                </div>
                <div className="d-flex justify-content-between small">
                  <span className="text-muted">Total Net Profit</span>
                  <strong className="font-mono-num" style={{ color: 'var(--success-color)' }}>
                    {formatCurrency(summary.profit, currency)}
                  </strong>
                </div>
              </div>
            </SectionCard>
          </div>
        </div>
      ) : (
        <div className="row g-4">
          <div className="col-12 col-md-6">
            <SectionCard title="Profit Overview" className="h-100">
              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted">Total Cost</span>
                <strong className="font-mono-num">{formatCurrency(summary.totalCost, currency)}</strong>
              </div>
              <div className="d-flex justify-content-between">
                <span className="text-muted">Total Profit</span>
                <strong className="font-mono-num" style={{ color: 'var(--success-color)' }}>
                  {formatCurrency(summary.profit, currency)}
                </strong>
              </div>
            </SectionCard>
          </div>
          <div className="col-12 col-md-6">
            <SectionCard title="Salesperson Activity" className="h-100">
              {sales.length === 0 ? (
                <p className="text-muted mb-0">No sales yet.</p>
              ) : (
                <div className="d-flex flex-column gap-2">
                  {sales.slice(0, 4).map((sale) => (
                    <div className="d-flex justify-content-between align-items-center py-1" key={sale.id}>
                      <div className="d-flex align-items-center gap-2">
                        <TeamCharacterBadge name={sale.salespersonName || 'Staff'} size={34} />
                        <div>
                          <div className="fw-semibold small">{sale.salespersonName || 'N/A'}</div>
                          <small className="text-muted font-mono-num">{sale.invoiceNo}</small>
                        </div>
                      </div>
                      <span className="pill-badge pill-accent font-mono-num">
                        {formatCurrency(sale.grandTotal, currency)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </SectionCard>
          </div>
        </div>
      )}

      {/* Recent Transactions & Top Catalog */}
      <div className="row g-4">
        <div className="col-12 col-xl-8">
          <SectionCard
            title="Recent Transactions"
            subtitle="Latest completed invoices"
            action={
              <Link to={`${basePath}/sales-records`} className="btn btn-soft btn-sm px-3">
                View All
              </Link>
            }
          >
            {loading ? (
              <div className="d-flex flex-column gap-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="skeleton-shimmer" style={{ height: 42 }} />
                ))}
              </div>
            ) : sales.length === 0 ? (
              <div className="text-center py-4 text-muted">No sales recorded yet.</div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Invoice</th>
                      <th>Cashier</th>
                      <th>Date</th>
                      <th>Revenue</th>
                      <th>Profit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sales.slice(0, 6).map((sale) => {
                      const cost = (sale.items || []).reduce((itemTotal, item) => {
                        const product = products.find((entry) => entry.id === item.productId);
                        return itemTotal + Number(product?.costPrice || 0) * Number(item.quantity || 0);
                      }, 0);
                      const profit = Number(sale.grandTotal || 0) - cost;
                      return (
                        <tr key={sale.id}>
                          <td className="font-mono-num fw-semibold">{sale.invoiceNo}</td>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <TeamCharacterBadge name={sale.salespersonName || 'Staff'} size={30} />
                              <span>{sale.salespersonName || 'N/A'}</span>
                            </div>
                          </td>
                          <td className="small text-muted">{new Date(sale.saleDate).toLocaleDateString()}</td>
                          <td className="font-mono-num fw-semibold">{formatCurrency(sale.grandTotal, currency)}</td>
                          <td>
                            <span className="pill-badge pill-success font-mono-num">
                              +{formatCurrency(profit, currency)}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </SectionCard>
        </div>

        <div className="col-12 col-xl-4">
          <SectionCard
            title="Catalog Spotlight"
            subtitle="Recently indexed inventory"
            className="h-100"
            action={
              <Link to={`${basePath}/products`} className="btn btn-soft btn-sm px-3">
                Manage
              </Link>
            }
          >
            {loading ? (
              <div className="d-flex flex-column gap-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="skeleton-shimmer" style={{ height: 48 }} />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-4 text-muted">No products found.</div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {products.slice(0, 5).map((product) => (
                  <div className="d-flex justify-content-between align-items-center gap-2" key={product.id}>
                    <div className="d-flex align-items-center gap-2 min-w-0">
                      <ProductImage src={product.imageUrl} alt={product.name} code={product.code} size={42} />
                      <div className="min-w-0">
                        <div className="fw-semibold text-truncate">{product.name}</div>
                        <small className="text-muted font-mono-num">{product.code}</small>
                      </div>
                    </div>
                    <span className="pill-badge pill-accent font-mono-num flex-shrink-0">
                      {formatCurrency(product.retailPrice, currency)}
                    </span>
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
