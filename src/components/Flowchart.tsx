import { useState, Fragment } from 'react';
import { AlertTriangle, Clock, CheckCircle, Users, DollarSign } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ResponsiveContainer
} from 'recharts';

const formatCurrency = (val: number) =>
  new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(val);

const STAGE_COLORS = ['#1e3a5f', '#1d4ed8', '#2563eb', '#dc2626', '#16a34a'];

const stages = [
  { id: 'talep', label: 'Talep', sublabel: 'Oluşturma', color: '#1e3a5f' },
  { id: 'ilk_onay', label: 'İlk Onay', sublabel: 'Departman Yöneticisi', color: '#1d4ed8' },
  { id: 'finans', label: 'Finans', sublabel: 'Bütçe Kontrolü', color: '#2563eb' },
  { id: 'ust_yonetim', label: 'Üst Yönetim', sublabel: 'Direktör Onayı', color: '#dc2626' },
  { id: 'karar', label: 'Karar', sublabel: 'Tamamlandı', color: '#16a34a' },
];

export default function Flowchart() {
  const { records } = useApp();
  const [hoveredStage, setHoveredStage] = useState<string | null>(null);

  const criticalRecords = records.filter(r => r.status === 'critical');
  const pendingRecords = records.filter(r => r.status === 'pending');
  const completedRecords = records.filter(r => r.status === 'completed');

  const totalPendingCost = [...criticalRecords, ...pendingRecords].reduce((s, r) => s + r.totalCost, 0);
  const avgDelay = records.reduce((s, r) => s + r.delayDays, 0) / (records.length || 1);

  // Gecikme dağılımı — her aşamada kaç gün bekleniyor (simüle)
  const stageDelayData = [
    { stage: 'Talep', gecikme: 0.5, maliyet: records.reduce((s,r) => s + r.totalCost * 0.05, 0) },
    { stage: 'İlk Onay', gecikme: avgDelay * 0.25, maliyet: records.reduce((s,r) => s + r.totalCost * 0.2, 0) },
    { stage: 'Finans', gecikme: avgDelay * 0.3, maliyet: records.reduce((s,r) => s + r.totalCost * 0.25, 0) },
    { stage: 'Üst Yönetim', gecikme: avgDelay * 0.4, maliyet: records.reduce((s,r) => s + r.totalCost * 0.45, 0) },
    { stage: 'Karar', gecikme: 0.2, maliyet: records.reduce((s,r) => s + r.totalCost * 0.05, 0) },
  ];

  const categoryFlow = ['satın_alma', 'üretim', 'finans', 'it', 'hr'].map(cat => {
    const catRecords = records.filter(r => r.category === cat);
    return {
      name: cat === 'satın_alma' ? 'Satın Alma' : cat === 'üretim' ? 'Üretim' : cat === 'finans' ? 'Finans' : cat === 'it' ? 'IT' : 'İK',
      bekleyen: catRecords.filter(r => r.status !== 'completed').length,
      tamamlanan: catRecords.filter(r => r.status === 'completed').length,
      maliyet: catRecords.reduce((s, r) => s + r.totalCost, 0),
    };
  }).filter(d => d.bekleyen + d.tamamlanan > 0);

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Süreç Akışı</h1>
          <p className="page-subtitle">SAP onay sürecindeki gecikme ve maliyet dağılımı</p>
        </div>
        <div className="header-badge critical">
          <AlertTriangle size={14} />
          <span>{criticalRecords.length} Kritik — {formatCurrency(totalPendingCost)} bekliyor</span>
        </div>
      </div>

      {/* KPI Şeridi */}
      <div className="flow-kpi-row">
        {[
          { label: 'Toplam Kayıt', value: records.length, icon: Users, color: '#2563eb', bg: '#eff6ff' },
          { label: 'Ort. Gecikme', value: `${avgDelay.toFixed(1)} gün`, icon: Clock, color: '#d97706', bg: '#fffbeb' },
          { label: 'Bekleyen Maliyet', value: formatCurrency(totalPendingCost), icon: DollarSign, color: '#dc2626', bg: '#fef2f2' },
          { label: 'Tamamlanan', value: completedRecords.length, icon: CheckCircle, color: '#16a34a', bg: '#f0fdf4' },
        ].map((k, i) => {
          const Icon = k.icon;
          return (
            <div key={i} className="flow-kpi-card">
              <div className="stat-icon" style={{ background: k.bg, color: k.color }}><Icon size={18} /></div>
              <div>
                <div className="stat-value" style={{ fontSize: 18 }}>{k.value}</div>
                <div className="stat-label">{k.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Süreç Akış Diyagramı */}
      <div className="flow-diagram-card">
        <h3 className="chart-title">Onay Süreci — Aşama Bazlı Gecikme Analizi</h3>
        <div className="flow-stages-row">
          {stages.map((stage, i) => {
            const data = stageDelayData[i];
            const isBottleneck = stage.id === 'ust_yonetim';
            const isHovered = hoveredStage === stage.id;
            const hasCritical = stage.id === 'ust_yonetim' && criticalRecords.length > 0;
            return (
              <Fragment key={stage.id}>
                <div
                  className={`flow-stage ${isBottleneck ? 'bottleneck' : ''} ${isHovered ? 'hovered' : ''}`}
                  onMouseEnter={() => setHoveredStage(stage.id)}
                  onMouseLeave={() => setHoveredStage(null)}
                  style={{ borderColor: stage.color }}
                >
                  <div className="flow-stage-top" style={{ background: stage.color }}>
                    <span className="flow-stage-label">{stage.label}</span>
                    <span className="flow-stage-sub">{stage.sublabel}</span>
                  </div>
                  <div className="flow-stage-body">
                    <div className="flow-stage-metric">
                      <Clock size={13} color="#64748b" />
                      <span>{data.gecikme.toFixed(1)} gün</span>
                    </div>
                    <div className="flow-stage-metric">
                      <DollarSign size={13} color="#64748b" />
                      <span>{(data.maliyet / 1000).toFixed(0)}K ₺</span>
                    </div>
                    {hasCritical && (
                      <div className="flow-stage-alert">
                        <AlertTriangle size={11} />
                        {criticalRecords.length} kritik
                      </div>
                    )}
                    {stage.id === 'ilk_onay' && pendingRecords.length > 0 && (
                      <div className="flow-stage-alert pending">
                        <Clock size={11} />
                        {pendingRecords.length} bekliyor
                      </div>
                    )}
                    {stage.id === 'karar' && (
                      <div className="flow-stage-alert done">
                        <CheckCircle size={11} />
                        {completedRecords.length} tamamlandı
                      </div>
                    )}
                  </div>
                </div>
                {i < stages.length - 1 && (
                  <div className="flow-connector">
                    <div className="flow-connector-line" style={{ background: isBottleneck || stages[i+1].id === 'ust_yonetim' ? '#fca5a5' : '#cbd5e1' }} />
                    <div className="flow-connector-arrow" style={{ borderLeftColor: isBottleneck || stages[i+1].id === 'ust_yonetim' ? '#fca5a5' : '#cbd5e1' }} />
                  </div>
                )}
              </Fragment>
            );
          })}
        </div>

        {/* Gecikme ısı çubuğu */}
        <div className="flow-heatbar">
          {stageDelayData.map((d, i) => {
            const maxDelay = Math.max(...stageDelayData.map(x => x.gecikme));
            const pct = (d.gecikme / maxDelay) * 100;
            return (
              <div key={i} className="flow-heatbar-item">
                <div className="flow-heatbar-track">
                  <div className="flow-heatbar-fill" style={{ width: `${pct}%`, background: pct > 70 ? '#dc2626' : pct > 40 ? '#d97706' : '#2563eb' }} />
                </div>
                <span className="flow-heatbar-label">{d.gecikme.toFixed(1)}g</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Alt grafikler */}
      <div className="charts-grid" style={{ marginTop: 20 }}>
        <div className="chart-card">
          <h3 className="chart-title">Aşama Bazlı Gecikme (Gün)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={stageDelayData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="stage" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              <Tooltip formatter={((v: unknown) => [`${Number(v ?? 0).toFixed(1)} gün`, 'Gecikme']) as any} />
              <Bar dataKey="gecikme" radius={[6, 6, 0, 0]} name="Gecikme">
                {stageDelayData.map((d, i) => (
                  <Cell key={i} fill={d.gecikme === Math.max(...stageDelayData.map(x => x.gecikme)) ? '#dc2626' : STAGE_COLORS[i]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3 className="chart-title">Kategori Bazlı Süreç Durumu</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={categoryFlow}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
              <Tooltip />
              <Bar dataKey="tamamlanan" stackId="a" fill="#16a34a" radius={[0,0,0,0]} name="Tamamlanan" />
              <Bar dataKey="bekleyen" stackId="a" fill="#dc2626" radius={[4,4,0,0]} name="Bekleyen" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card wide">
          <h3 className="chart-title">Aşama Bazlı Maliyet Dağılımı (₺)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={stageDelayData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} tickFormatter={v => `${(v/1000).toFixed(0)}K`} />
              <YAxis type="category" dataKey="stage" width={100} tick={{ fontSize: 11, fill: '#64748b' }} />
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              <Tooltip formatter={((v: unknown) => formatCurrency(Number(v ?? 0))) as any} />
              <Bar dataKey="maliyet" radius={[0, 6, 6, 0]} name="Maliyet">
                {stageDelayData.map((_, i) => (
                  <Cell key={i} fill={STAGE_COLORS[i]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
