import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type { DecisionRecord } from '../types';
import { calculateCost } from '../data/mockData';

interface Props {
  record?: DecisionRecord | null;
  onSave: (data: Omit<DecisionRecord, 'id' | 'totalCost'>) => void;
  onClose: () => void;
}

const emptyForm: Omit<DecisionRecord, 'id' | 'totalCost'> = {
  title: '', department: '', responsible: '', startDate: '', decisionDate: null,
  delayDays: 0, hourlyRate: 0, affectedPersonnel: 1, opportunityCost: 0,
  status: 'pending', category: 'satın_alma', description: '',
};

export default function RecordModal({ record, onSave, onClose }: Props) {
  const [form, setForm] = useState<Omit<DecisionRecord, 'id' | 'totalCost'>>(emptyForm);

  useEffect(() => {
    if (record) {
      setForm({
        title: record.title, department: record.department, responsible: record.responsible,
        startDate: record.startDate, decisionDate: record.decisionDate,
        delayDays: record.delayDays, hourlyRate: record.hourlyRate,
        affectedPersonnel: record.affectedPersonnel, opportunityCost: record.opportunityCost,
        status: record.status, category: record.category, description: record.description,
      });
    }
  }, [record]);

  const set = (field: string, value: string | number | null) =>
    setForm(prev => ({ ...prev, [field]: value }));

  const previewCost = calculateCost({ ...form, delayDays: Number(form.delayDays) });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ ...form, delayDays: Number(form.delayDays), hourlyRate: Number(form.hourlyRate), affectedPersonnel: Number(form.affectedPersonnel), opportunityCost: Number(form.opportunityCost), decisionDate: form.decisionDate || null });
  };

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{record ? 'Kaydı Düzenle' : 'Yeni Kayıt Ekle'}</h2>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-grid">
            <div className="form-group full">
              <label>Başlık</label>
              <input required value={form.title} onChange={e => set('title', e.target.value)} placeholder="Karar başlığı" />
            </div>
            <div className="form-group">
              <label>Departman</label>
              <input required value={form.department} onChange={e => set('department', e.target.value)} placeholder="Departman" />
            </div>
            <div className="form-group">
              <label>Sorumlu</label>
              <input required value={form.responsible} onChange={e => set('responsible', e.target.value)} placeholder="Ad Soyad" />
            </div>
            <div className="form-group">
              <label>Kategori</label>
              <select value={form.category} onChange={e => set('category', e.target.value)}>
                <option value="satın_alma">Satın Alma</option>
                <option value="üretim">Üretim</option>
                <option value="finans">Finans</option>
                <option value="it">IT</option>
                <option value="hr">İnsan Kaynakları</option>
              </select>
            </div>
            <div className="form-group">
              <label>Durum</label>
              <select value={form.status} onChange={e => set('status', e.target.value)}>
                <option value="pending">Beklemede</option>
                <option value="critical">Kritik</option>
                <option value="completed">Tamamlandı</option>
              </select>
            </div>
            <div className="form-group">
              <label>Başlangıç Tarihi</label>
              <input type="date" required value={form.startDate} onChange={e => set('startDate', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Karar Tarihi</label>
              <input type="date" value={form.decisionDate ?? ''} onChange={e => set('decisionDate', e.target.value || null)} />
            </div>
            <div className="form-group">
              <label>Gecikme (Gün)</label>
              <input type="number" min="0" required value={form.delayDays} onChange={e => set('delayDays', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Saatlik Maliyet (₺)</label>
              <input type="number" min="0" required value={form.hourlyRate} onChange={e => set('hourlyRate', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Etkilenen Personel</label>
              <input type="number" min="1" required value={form.affectedPersonnel} onChange={e => set('affectedPersonnel', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Fırsat Kaybı (₺)</label>
              <input type="number" min="0" required value={form.opportunityCost} onChange={e => set('opportunityCost', e.target.value)} />
            </div>
            <div className="form-group full">
              <label>Açıklama</label>
              <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={3} placeholder="Gecikme açıklaması..." />
            </div>
          </div>

          <div className="cost-preview">
            <span>Tahmini Toplam Maliyet</span>
            <strong>{formatCurrency(previewCost)}</strong>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>İptal</button>
            <button type="submit" className="btn-primary">Kaydet</button>
          </div>
        </form>
      </div>
    </div>
  );
}
