import Icon from './Icon.jsx';

const navigation = [
  { id: 'overview', icon: 'home', label: 'Live Monitoring' },
  { id: 'planner', icon: 'clock', label: 'Outdoor planner' },
  { id: 'compare', icon: 'compare', label: 'Compare places' },
  { id: 'campus', icon: 'calendar', label: 'Campus board' },
  { id: 'insights', icon: 'chart', label: 'Air insights' },
  { id: 'aqi-guide', icon: 'scale', label: 'India vs US AQI' },
  { id: 'learn', icon: 'sprout', label: 'Clean air tips' },
];

export default function Sidebar({ activePage, onNavigate }) {
  return (
    <aside className="sidebar">
      <p className="nav-label">Explore AirAware</p>
      {navigation.map((item) => (
        <button
          key={item.id}
          type="button"
          className={`nav-btn ${activePage === item.id ? 'active' : ''}`}
          onClick={() => onNavigate(item.id)}
        >
          <span className="ico"><Icon name={item.icon} /></span>{item.label}
        </button>
      ))}

      <div className="sidebar-note">
        <strong>Small steps matter</strong>
        <p>Understand your local air.</p>
        <p>Plan thoughtfully outdoors.</p>
        <p>Help your community stay informed.</p>
      </div>
    </aside>
  );
}
