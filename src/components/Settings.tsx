import { useState } from 'react';
import { Save, User, Bell, Shield, Database } from 'lucide-react';
import { currentUser } from '../data/mockData';

export default function Settings() {
  const [saved, setSaved] = useState(false);
  const [settings, setSettings] = useState({
    defaultHourlyRate: 850,
    workHoursPerDay: 8,
    currency: 'TRY',
    language: 'tr',
    emailNotifications: true,
    criticalAlerts: true,
    weeklyReport: false,
    autoCalculate: true,
  });

  const set = (field: string, value: string | number | boolean) =>
    setSettings(prev => ({ ...prev, [field]: value }));

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Ayarlar</h1>
          <p className="page-subtitle">Sistem ve hesaplama ayarları</p>
        </div>
        <button className="btn-primary" onClick={handleSave}>
          <Save size={16} /> {saved ? 'Kaydedildi ✓' : 'Kaydet'}
        </button>
      </div>

      <div className="settings-grid">
        <div className="settings-card">
          <div className="settings-card-header">
            <User size={18} color="#2563eb" />
            <h3>Kullanıcı Profili</h3>
          </div>
          <div className="settings-body">
            <div className="profile-row">
              <div className="profile-avatar-lg">{currentUser.avatar}</div>
              <div>
                <div className="profile-name">{currentUser.name}</div>
                <div className="profile-role">{currentUser.role}</div>
              </div>
            </div>
            <div className="form-group">
              <label>Ad Soyad</label>
              <input defaultValue={currentUser.name} readOnly />
            </div>
            <div className="form-group">
              <label>Rol</label>
              <input defaultValue={currentUser.role} readOnly />
            </div>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <Database size={18} color="#2563eb" />
            <h3>Hesaplama Parametreleri</h3>
          </div>
          <div className="settings-body">
            <div className="form-group">
              <label>Varsayılan Saatlik Maliyet (₺)</label>
              <input type="number" value={settings.defaultHourlyRate}
                onChange={e => set('defaultHourlyRate', Number(e.target.value))} />
            </div>
            <div className="form-group">
              <label>Günlük Çalışma Saati</label>
              <input type="number" value={settings.workHoursPerDay}
                onChange={e => set('workHoursPerDay', Number(e.target.value))} />
            </div>
            <div className="form-group">
              <label>Para Birimi</label>
              <select value={settings.currency} onChange={e => set('currency', e.target.value)}>
                <option value="TRY">Türk Lirası (₺)</option>
                <option value="USD">US Dollar ($)</option>
                <option value="EUR">Euro (€)</option>
              </select>
            </div>
            <div className="form-group">
              <label>Dil</label>
              <select value={settings.language} onChange={e => set('language', e.target.value)}>
                <option value="tr">Türkçe</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <Bell size={18} color="#2563eb" />
            <h3>Bildirimler</h3>
          </div>
          <div className="settings-body">
            {[
              { key: 'emailNotifications', label: 'E-posta Bildirimleri', desc: 'Yeni kayıtlar için e-posta al' },
              { key: 'criticalAlerts', label: 'Kritik Uyarılar', desc: 'Kritik gecikmelerde anlık bildirim' },
              { key: 'weeklyReport', label: 'Haftalık Rapor', desc: 'Her Pazartesi özet rapor' },
              { key: 'autoCalculate', label: 'Otomatik Hesaplama', desc: 'Kayıt girildiğinde otomatik hesapla' },
            ].map(item => (
              <div key={item.key} className="toggle-row">
                <div>
                  <div className="toggle-label">{item.label}</div>
                  <div className="toggle-desc">{item.desc}</div>
                </div>
                <button
                  className={`toggle-btn ${settings[item.key as keyof typeof settings] ? 'on' : 'off'}`}
                  onClick={() => set(item.key, !settings[item.key as keyof typeof settings])}
                >
                  <div className="toggle-thumb" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <Shield size={18} color="#2563eb" />
            <h3>Sistem Bilgisi</h3>
          </div>
          <div className="settings-body">
            {[
              { label: 'Uygulama', value: 'Karar Gecikmesi Maliyet Hesaplayıcısı' },
              { label: 'Versiyon', value: 'v1.0.0' },
              { label: 'Platform', value: 'SAP BTP' },
              { label: 'Ortam', value: 'Production' },
            ].map((item, i) => (
              <div key={i} className="info-row">
                <span className="info-label">{item.label}</span>
                <span className="info-value">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
