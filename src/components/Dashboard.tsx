import { TrendingDown, Clock, AlertTriangle, CheckCircle, DollarSign } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, Legend
} from 'recharts';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const tooltipCurrency = (v: any) => formatCurrency(Number(v ?? 0));
import { useApp } from '../context/AppContext';

const COLORS = ['#1e3a5f', '#2563eb', '#3b82f6', '#60a5fa', '#93c5fd'];

const formatCurrency = (val: number) =>
  new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(val);

export default function Dashboard() {
  const { records } = useApp();

  const totalCost = records.reduce((s, r) => s + r.totalCost, 0);
  const avgDelay = records.reduce((s, r) => s + r.delayDays, 0) / records.length;
  const criticalCount = records.filter(r => r.status === 'critical').length;
  const completedCount = records.filter(r => r.status === 'completed').length;

  const categoryData = ['satın_alma', 'üretim', 'finans', 'it', 'hr'].map(cat => ({
    name: cat.charAt(0).toUpperCase() + cat.slice(1).replace('_', ' '),
    value: records.filter(r => r.category === cat).reduce((s, r) => s + r.totalCost, 0),
    count: records.filter(r => r.category === cat).length,
  })).filter(d => d.value > 0);

  const trendData = records.map(r => ({
    name: r.title.substring(0, 12) + '...',
    maliyet: r.totalCost,
    gecikme: r.delayDays,
  }));

  const stats = [
    { label: 'Toplam Maliyet', value: formatCurrency(totalCost), icon: DollarSign, color: '#2563eb', bg: '#eff6ff' },
    { label: 'Ort. Gecikme', value: `${avgDelay.toFixed(1)} gün`, icon: Clock, color: '#7c3aed', bg: '#f5f3ff' },
    { label: 'Kritik Kayıt', value: criticalCount.toString(), icon: AlertTriangle, color: '#dc2626', bg: '#fef2f2' },
    { label: 'Tamamlanan', value: completedCount.toString(), icon: CheckCircle, color: '#16a34a', bg: '#f0fdf4' },
  ];

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Karar gecikmesi maliyet özeti</p>
        </div>
        <div className="header-badge">
          <TrendingDown size={14} />
          <span>Canlı Veri</span>
        </div>
      </div>

      <div className="stats-grid">
        {stats.map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={i} className="stat-card">
              <div className="stat-icon" style={{ background: s.bg, color: s.color }}>
                <Icon size={20} />
              </div>
              <div className="stat-info">
                <span className="stat-value">{s.value}</span>
                <span className="stat-label">{s.label}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="charts-grid">
        <div className="chart-card wide">
          <h3 className="chart-title">Maliyet Trendi</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="costGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} tickFormatter={v => `${(v / 1000).toFixed(0)}K`} />
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              <Tooltip formatter={((v: unknown) => [tooltipCurrency(v), '']) as any} />
              <Area type="monotone" dataKey="maliyet" stroke="#2563eb" fill="url(#costGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3 className="chart-title">Kategoriye Göre</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={categoryData} cx="50%" cy="50%" innerRadius={55} outerRadius={85}
                dataKey="value" nameKey="name" paddingAngle={3}>
                {categoryData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              <Tooltip formatter={((v: unknown) => [tooltipCurrency(v), '']) as any} />
              <Legend iconType="circle" iconSize={8} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card wide">
          <h3 className="chart-title">Gecikme Günü Karşılaştırması</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
              <Tooltip />
              <Bar dataKey="gecikme" fill="#1e3a5f" radius={[4, 4, 0, 0]} name="Gecikme (gün)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
