import { useState } from 'react';
import { Plus, Pencil, Trash2, Search, AlertTriangle, Clock, CheckCircle, X, Users, Calendar, Tag } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { DecisionRecord } from '../types';
import RecordModal from './RecordModal';

const statusConfig = {
  pending: { label: 'Beklemede', icon: Clock, color: '#d97706', bg: '#fffbeb' },
  critical: { label: 'Kritik', icon: AlertTriangle, color: '#dc2626', bg: '#fef2f2' },
  completed: { label: 'Tamamlandı', icon: CheckCircle, color: '#16a34a', bg: '#f0fdf4' },
};

const categoryLabels: Record<string, string> = {
  satın_alma: 'Satın Alma', üretim: 'Üretim', finans: 'Finans', it: 'IT', hr: 'İnsan Kaynakları',
};

const formatCurrency = (val: number) =>
  new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(val);

export default function Records() {
  const { records, addRecord, updateRecord, deleteRecord } = useApp();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<DecisionRecord | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<DecisionRecord | null>(null);

  const filtered = records.filter(r =>
    r.title.toLowerCase().includes(search.toLowerCase()) ||
    r.department.toLowerCase().includes(search.toLowerCase()) ||
    r.responsible.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = (data: Omit<DecisionRecord, 'id' | 'totalCost'>) => {
    if (editRecord) { updateRecord(editRecord.id, data); if (selectedRecord?.id === editRecord.id) setSelectedRecord({ ...data, id: editRecord.id, totalCost: 0 }); }
    else addRecord(data);
    setModalOpen(false);
    setEditRecord(null);
  };

  const handleEdit = (r: DecisionRecord) => { setEditRecord(r); setModalOpen(true); };
  const handleDelete = (id: string) => {
    deleteRecord(id);
    setDeleteConfirm(null);
    if (selectedRecord?.id === id) setSelectedRecord(null);
  };

  const operationalCost = (r: DecisionRecord) => r.delayDays * 8 * r.hourlyRate * r.affectedPersonnel;
  const inefficiencyCost = (r: DecisionRecord) => operationalCost(r) * 0.2;

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Kayıtlar</h1>
          <p className="page-subtitle">{records.length} kayıt bulundu</p>
        </div>
        <button className="btn-primary" onClick={() => { setEditRecord(null); setModalOpen(true); }}>
          <Plus size={16} /> Yeni Kayıt
        </button>
      </div>

      <div className="search-bar">
        <Search size={16} />
        <input
          placeholder="Başlık, departman veya sorumlu ara..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className={`records-layout ${selectedRecord ? 'with-detail' : ''}`}>
        <div className="table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Başlık</th>
                <th>Departman</th>
                <th>Sorumlu</th>
                <th>Gecikme</th>
                <th>Durum</th>
                <th>Toplam Maliyet</th>
                <th>İşlem</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(r => {
                const sc = statusConfig[r.status];
                const Icon = sc.icon;
                const isSelected = selectedRecord?.id === r.id;
                return (
                  <tr key={r.id} className={isSelected ? 'row-selected' : ''} onClick={() => setSelectedRecord(isSelected ? null : r)} style={{ cursor: 'pointer' }}>
                    <td>
                      <div className="cell-title">{r.title}</div>
                      <div className="cell-sub">{categoryLabels[r.category]}</div>
                    </td>
                    <td>{r.department}</td>
                    <td>{r.responsible}</td>
                    <td><span className="delay-badge">{r.delayDays} gün</span></td>
                    <td>
                      <span className="status-badge" style={{ color: sc.color, background: sc.bg }}>
                        <Icon size={12} /> {sc.label}
                      </span>
                    </td>
                    <td><strong className="cost-cell">{formatCurrency(r.totalCost)}</strong></td>
                    <td>
                      <div className="action-btns" onClick={e => e.stopPropagation()}>
                        <button className="action-btn edit" onClick={() => handleEdit(r)}><Pencil size={14} /></button>
                        <button className="action-btn delete" onClick={() => setDeleteConfirm(r.id)}><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="empty-state">Kayıt bulunamadı</div>}
        </div>

        {selectedRecord && (() => {
          const r = records.find(x => x.id === selectedRecord.id) || selectedRecord;
          const sc = statusConfig[r.status];
          const StatusIcon = sc.icon;
          const opCost = operationalCost(r);
          const inCost = inefficiencyCost(r);
          return (
            <div className="detail-panel">
              <div className="detail-header">
                <h3>Kayıt Detayı</h3>
                <button className="modal-close" onClick={() => setSelectedRecord(null)}><X size={16} /></button>
              </div>

              <div className="detail-status-row">
                <span className="status-badge" style={{ color: sc.color, background: sc.bg, fontSize: 12, padding: '5px 12px' }}>
                  <StatusIcon size={13} /> {sc.label}
                </span>
                <span className="detail-category">{categoryLabels[r.category]}</span>
              </div>

              <h2 className="detail-title">{r.title}</h2>
              <p className="detail-desc">{r.description}</p>

              <div className="detail-meta-grid">
                <div className="detail-meta-item">
                  <Users size={14} color="#64748b" />
                  <div>
                    <span className="detail-meta-label">Sorumlu</span>
                    <span className="detail-meta-value">{r.responsible}</span>
                  </div>
                </div>
                <div className="detail-meta-item">
                  <Tag size={14} color="#64748b" />
                  <div>
                    <span className="detail-meta-label">Departman</span>
                    <span className="detail-meta-value">{r.department}</span>
                  </div>
                </div>
                <div className="detail-meta-item">
                  <Calendar size={14} color="#64748b" />
                  <div>
                    <span className="detail-meta-label">Başlangıç</span>
                    <span className="detail-meta-value">{r.startDate}</span>
                  </div>
                </div>
                <div className="detail-meta-item">
                  <Calendar size={14} color="#64748b" />
                  <div>
                    <span className="detail-meta-label">Karar Tarihi</span>
                    <span className="detail-meta-value">{r.decisionDate || '—'}</span>
                  </div>
                </div>
                <div className="detail-meta-item">
                  <Clock size={14} color="#64748b" />
                  <div>
                    <span className="detail-meta-label">Gecikme</span>
                    <span className="detail-meta-value">{r.delayDays} gün</span>
                  </div>
                </div>
                <div className="detail-meta-item">
                  <Users size={14} color="#64748b" />
                  <div>
                    <span className="detail-meta-label">Etkilenen Personel</span>
                    <span className="detail-meta-value">{r.affectedPersonnel} kişi</span>
                  </div>
                </div>
              </div>

              <div className="detail-cost-section">
                <h4 className="detail-section-title">Maliyet Dökümü</h4>
                <div className="detail-cost-rows">
                  <div className="detail-cost-row">
                    <span>Operasyonel Duruş</span>
                    <strong>{formatCurrency(opCost)}</strong>
                  </div>
                  <div className="detail-cost-row">
                    <span>Verimsizlik (%20)</span>
                    <strong>{formatCurrency(inCost)}</strong>
                  </div>
                  <div className="detail-cost-row">
                    <span>Fırsat Kaybı</span>
                    <strong>{formatCurrency(r.opportunityCost)}</strong>
                  </div>
                  <div className="detail-cost-row total">
                    <span>Toplam Maliyet</span>
                    <strong>{formatCurrency(r.totalCost)}</strong>
                  </div>
                </div>
              </div>

              <div className="detail-cost-bar">
                <div style={{ width: `${(opCost / r.totalCost) * 100}%`, background: '#1e3a5f' }} title="Operasyonel" />
                <div style={{ width: `${(inCost / r.totalCost) * 100}%`, background: '#2563eb' }} title="Verimsizlik" />
                <div style={{ width: `${(r.opportunityCost / r.totalCost) * 100}%`, background: '#60a5fa' }} title="Fırsat" />
              </div>
              <div className="detail-cost-bar-legend">
                <span><i style={{ background: '#1e3a5f' }} />Operasyonel</span>
                <span><i style={{ background: '#2563eb' }} />Verimsizlik</span>
                <span><i style={{ background: '#60a5fa' }} />Fırsat Kaybı</span>
              </div>

              <div className="detail-actions">
                <button className="btn-secondary" style={{ flex: 1 }} onClick={() => handleEdit(r)}><Pencil size={14} /> Düzenle</button>
                <button className="btn-danger" style={{ flex: 1 }} onClick={() => setDeleteConfirm(r.id)}><Trash2 size={14} /> Sil</button>
              </div>
            </div>
          );
        })()}
      </div>

      {modalOpen && (
        <RecordModal
          record={editRecord}
          onSave={handleSave}
          onClose={() => { setModalOpen(false); setEditRecord(null); }}
        />
      )}

      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="confirm-modal" onClick={e => e.stopPropagation()}>
            <AlertTriangle size={32} color="#dc2626" />
            <h3>Kaydı Sil</h3>
            <p>Bu kaydı silmek istediğinizden emin misiniz?</p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setDeleteConfirm(null)}>İptal</button>
              <button className="btn-danger" onClick={() => handleDelete(deleteConfirm)}>Sil</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
