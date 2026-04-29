import {
  LayoutDashboard, FileText, BarChart3, Settings, TrendingDown,
  ChevronRight, LogOut, Bell
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { currentUser } from '../data/mockData';

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'records', label: 'Kayıtlar', icon: FileText },
  { id: 'reports', label: 'Raporlar', icon: BarChart3 },
  { id: 'flowchart', label: 'Süreç Akışı', icon: TrendingDown },
  { id: 'settings', label: 'Ayarlar', icon: Settings },
];

export default function Sidebar() {
  const { activeMenu, setActiveMenu } = useApp();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">
          <TrendingDown size={20} />
        </div>
        <div className="logo-text">
          <span className="logo-title">KGM</span>
          <span className="logo-sub">Hesaplayıcı</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <p className="nav-section-label">ANA MENÜ</p>
        {menuItems.map(item => {
          const Icon = item.icon;
          const isActive = activeMenu === item.id;
          return (
            <button
              key={item.id}
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setActiveMenu(item.id)}
            >
              <Icon size={18} />
              <span>{item.label}</span>
              {isActive && <ChevronRight size={14} className="nav-chevron" />}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="notification-btn">
          <Bell size={16} />
          <span className="notif-badge">3</span>
        </div>
        <div className="user-info">
          <div className="user-avatar">{currentUser.avatar}</div>
          <div className="user-details">
            <span className="user-name">{currentUser.name}</span>
            <span className="user-role">{currentUser.role}</span>
          </div>
        </div>
        <button className="logout-btn">
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  );
}
