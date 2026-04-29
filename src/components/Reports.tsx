import { FileDown, TrendingUp, TrendingDown } from 'lucide-react';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ZAxis,
  BarChart, Bar, Cell, Legend
} from 'recharts';
import { useApp } from '../context/AppContext';

const formatCurrency = (val: number) =>
  new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(val);

const COLORS = ['#1e3a5f', '#2563eb', '#3b82f6', '#60a5fa', '#93c5fd'];

export default function Reports() {
  const { records } = useApp();

  const totalCost = records.reduce((s, r) => s + r.totalCost, 0);
  const operationalCost = records.reduce((s, r) => s + r.delayDays * 8 * r.hourlyRate * r.affectedPersonnel, 0);
  const opportunityCost = records.reduce((s, r) => s + r.opportunityCost, 0);
  const inefficiencyCost = operationalCost * 0.2;

  const costBreakdown = [
    { name: 'Operasyonel Duruş', value: operationalCost, pct: ((operationalCost / totalCost) * 100).toFixed(1) },
    { name: 'Fırsat Kaybı', value: opportunityCost, pct: ((opportunityCost / totalCost) * 100).toFixed(1) },
    { name: 'Verimsizlik', value: inefficiencyCost, pct: ((inefficiencyCost / totalCost) * 100).toFixed(1) },
  ];

  const radarData = ['satın_alma', 'üretim', 'finans', 'it', 'hr'].map(cat => ({
    category: cat.charAt(0).toUpperCase() + cat.slice(1),
    maliyet: records.filter(r => r.category === cat).reduce((s, r) => s + r.totalCost, 0) / 1000,
    gecikme: records.filter(r => r.category === cat).reduce((s, r) => s + r.delayDays, 0),
  }));

  const scatterData = records.map(r => ({
    x: r.delayDays,
    y: r.totalCost / 1000,
    z: r.affectedPersonnel,
    name: r.title,
  }));

  const topRecords = [...records].sort((a, b) => b.totalCost - a.totalCost).slice(0, 5);

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Raporlar</h1>
          <p className="page-subtitle">Detaylı maliyet analizi</p>
        </div>
        <button className="btn-secondary">
          <FileDown size={16} /> Rapor İndir
        </button>
      </div>

      <div className="cost-breakdown-grid">
        {costBreakdown.map((c, i) => (
          <div key={i} className="breakdown-card">
            <div className="breakdown-header">
              <span className="breakdown-label">{c.name}</span>
              <span className="breakdown-pct">%{c.pct}</span>
            </div>
            <div className="breakdown-value">{formatCurrency(c.value)}</div>
            <div className="breakdown-bar">
              <div className="breakdown-fill" style={{ width: `${c.pct}%`, background: COLORS[i] }} />
            </div>
          </div>
        ))}
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3 className="chart-title">Kategori Radar Analizi</h3>
          <ResponsiveContainer width="100%" height={250}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#e2e8f0" />
              <PolarAngleAxis dataKey="category" tick={{ fontSize: 11, fill: '#64748b' }} />
              <Radar name="Maliyet (K₺)" dataKey="maliyet" stroke="#2563eb" fill="#2563eb" fillOpacity={0.25} />
              <Radar name="Gecikme (gün)" dataKey="gecikme" stroke="#1e3a5f" fill="#1e3a5f" fillOpacity={0.15} />
              <Legend />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3 className="chart-title">Gecikme vs Maliyet</h3>
          <ResponsiveContainer width="100%" height={250}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="x" name="Gecikme (gün)" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis dataKey="y" name="Maliyet (K₺)" tick={{ fontSize: 11, fill: '#64748b' }} />
              <ZAxis dataKey="z" range={[60, 200]} />
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              <Tooltip cursor={{ strokeDasharray: '3 3' }} formatter={((v: unknown, n: unknown) => [n === 'y' ? `${Number(v ?? 0)}K ₺` : `${Number(v ?? 0)} gün`, n === 'y' ? 'Maliyet' : 'Gecikme']) as any} />
              <Scatter data={scatterData} fill="#2563eb" fillOpacity={0.7} />
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card wide">
          <h3 className="chart-title">En Yüksek Maliyetli 5 Kayıt</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={topRecords} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} tickFormatter={v => `${(v / 1000).toFixed(0)}K`} />
              <YAxis type="category" dataKey="title" width={130} tick={{ fontSize: 11, fill: '#64748b' }} />
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              <Tooltip formatter={((v: unknown) => formatCurrency(Number(v ?? 0))) as any} />
              <Bar dataKey="totalCost" radius={[0, 4, 4, 0]} name="Toplam Maliyet">
                {topRecords.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="report-table-card">
        <h3 className="chart-title">Özet Tablo</h3>
        <table className="data-table">
          <thead>
            <tr>
              <th>Kayıt</th>
              <th>Gecikme</th>
              <th>Operasyonel</th>
              <th>Fırsat Kaybı</th>
              <th>Toplam</th>
              <th>Trend</th>
            </tr>
          </thead>
          <tbody>
            {records.map(r => {
              const opCost = r.delayDays * 8 * r.hourlyRate * r.affectedPersonnel;
              const isHigh = r.totalCost > totalCost / records.length;
              return (
                <tr key={r.id}>
                  <td><strong>{r.title}</strong></td>
                  <td>{r.delayDays} gün</td>
                  <td>{formatCurrency(opCost)}</td>
                  <td>{formatCurrency(r.opportunityCost)}</td>
                  <td><strong>{formatCurrency(r.totalCost)}</strong></td>
                  <td>
                    {isHigh
                      ? <span style={{ color: '#dc2626', display: 'flex', alignItems: 'center', gap: 4 }}><TrendingUp size={14} /> Yüksek</span>
                      : <span style={{ color: '#16a34a', display: 'flex', alignItems: 'center', gap: 4 }}><TrendingDown size={14} /> Normal</span>
                    }
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
