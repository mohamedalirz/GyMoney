import { useNavigate, useLocation} from "react-router-dom";


const navItems = [
  { label: "Dashboard", icon: "⊞", path: "/main/dashboard" },
  { label: "Clients", icon: "👤", path: "/main/clients" },
  { label: "Plans", icon: "📄", path: "/main/plans" },
  { label: "Subscriptions", icon: "🖥", path: "/main/subscriptions" },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  
  const getActiveNav = () => {
    const path = location.pathname;
    const item = navItems.find(item => path.includes(item.path));
    return item?.label || "Dashboard";
  };

  return (
    <aside className="sidebar">
      <div className="logo">
        <span className="logo-gym">Gy</span>
        <span className="logo-money">Money.</span>
      </div>
      <nav className="nav">
        {navItems.map((item) => (
          <button
            key={item.label}
            className={`nav-item ${getActiveNav() === item.label ? "nav-item-active" : ""}`}
            onClick={() => navigate(item.path)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
}