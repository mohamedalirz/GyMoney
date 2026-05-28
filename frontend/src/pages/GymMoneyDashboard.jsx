import { useState } from "react";
import { useEffect } from "react";
import axios from "axios";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import "../styles/GyMoneyDashboard.css"; // Import the CSS file



const miniData = [
  { v: 30 }, { v: 28 }, { v: 35 }, { v: 32 }, { v: 40 }, { v: 38 }, { v: 45 },
];
const miniDataRed = [
  { v: 50 }, { v: 45 }, { v: 48 }, { v: 42 }, { v: 44 }, { v: 40 }, { v: 38 },
];


function MiniChart({ data, color, dotColor }) {
  return (
    <ResponsiveContainer width="100%" height={40}>
      <LineChart data={data}>
        <Line
          type="monotone"
          dataKey="v"
          stroke={color}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, fill: dotColor || color }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

export default function GymMoneyDashboard() {
  const [activeNav, setActiveNav] = useState("Dashboard");
  const [clients , setClients] = useState([]);
  const [subscriptions , setSubscriptions] = useState([]);
  const [myClientsIds, setMyClientsIds] = useState([]);
  const [activeSubscriptions, setActiveSubscriptions] = useState([]);
  const [expiredSubscriptions, setExpiredSubscriptions] = useState([]);
  const [plans, setPlans] = useState([]);
  const [income, setIncome] = useState(0);
  const [clientGrowthData, setClientGrowthData] = useState([]);
  const [activityFeed, setActivityFeed] = useState([]);
  const myId = JSON.parse(localStorage.getItem("user"))?.id;

  // Fixed: Combined all data fetching into one useEffect
  useEffect(() => {
    const fetchAllData = async () => {
      await fetchClients();
      await fetchSubscriptions(); // Fixed typo from ferchSubscriptions
      await fetchPlans();
    };
    
    fetchAllData();
  }, []); // Empty dependency array - runs once on mount

  // Fixed: Calculate activity feed when subscriptions or clients change
  useEffect(() => {
    if (subscriptions.length > 0 || clients.length > 0) {
      const activities = calculateActivityFeed(subscriptions, clients);
      setActivityFeed(activities);
    }
  }, [subscriptions, clients]); // Added proper dependencies

  // Fixed: Calculate client growth data when subscriptions or clients change
  useEffect(() => {
    if (subscriptions.length > 0 || clients.length > 0) {
      calculateClientGrowthData();
    }
  }, [subscriptions, clients]); // Added proper dependencies

  // Fixed: Calculate income when activeSubscriptions change
  useEffect(() => {
    if (activeSubscriptions.length > 0) {
      calculateIncome();
    } else {
      setIncome(0);
    }
  }, [activeSubscriptions]); // Already had correct dependency

  const fetchClients = async () => {
    try {
      const response = await axios.get("http://localhost:8081/clients");
      const myClients = response.data.filter(c => c.user.id === myId);
      setClients(myClients);
          
    }catch (err) {
      console.error("Error fetching clients:", err);
    }
  }

  // Fixed: Typo from ferchSubscriptions to fetchSubscriptions
  const fetchSubscriptions = async () => {
    try {
      const response = await axios.get("http://localhost:8081/subs");
      const mySubscriptions = response.data.filter(s => 
        s.userId === myId
      );
      const activeSubs = mySubscriptions.filter(s => s.status === "ACTIVE");
      const expiredSubs = mySubscriptions.filter(s => s.status === "EXPIRED");
      setActiveSubscriptions(activeSubs);
      setExpiredSubscriptions(expiredSubs);
      setSubscriptions(mySubscriptions);
 
    }catch (err) {
      console.error("Error fetching subscriptions:", err);
    }
  }

  const fetchPlans = async () => {
    try {
      const response = await axios.get(`http://localhost:8081/plans/user/${myId}`);
      setPlans(response.data);
    }catch (err) {
      console.error("Error fetching plans:", err);
    }
  }

  const calculateIncome = () => {
    let total = 0;
    activeSubscriptions.forEach(sub => {
      total += sub.plan?.price || 0;
    });
    
    setIncome(total);
  };

  const calculateClientGrowthData = () => {
    // Get all subscriptions
    const allSubscriptions = subscriptions; // Your subscriptions array
    const allClients = clients; // Your clients array
    
    // Define months (last 6 months)
    const months = [];
    const today = new Date();
    for (let i = 5; i >= 0; i--) {
      const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const monthName = date.toLocaleString('default', { month: 'short' });
      months.push({
        name: monthName,
        year: date.getFullYear(),
        month: date.getMonth()
      });
    }
    
    // Calculate data for each month
    const growthData = months.map(month => {
      // Count clients who joined in this month
      const clientsCount = allClients.filter(client => {
        const joinDate = new Date(client.joinDate);
        return joinDate.getMonth() === month.month && 
             joinDate.getFullYear() === month.year;
      }).length;
      
      // Calculate attendance (active subscriptions in this month)
      const attendanceCount = allSubscriptions.filter(sub => {
        const startDate = new Date(sub.startDate);
        return startDate.getMonth() === month.month && 
             startDate.getFullYear() === month.year &&
             sub.status === "ACTIVE";
      }).length;
      
      return {
        month: month.name,
        clients: clientsCount,
        attendance: attendanceCount
      };
    });
    
    // Cumulative client count (running total)
    let runningTotal = 0;
    const cumulativeData = growthData.map(data => {
      runningTotal += data.clients;
      return {
        ...data,
        clients: runningTotal
      };
    });
    
    console.log("Calculated growth data:", cumulativeData);
    setClientGrowthData(cumulativeData);
    
    return cumulativeData;
  };

  const calculateActivityFeed = (subscriptions, clients) => {
    const activities = [];
    const now = new Date();
    
    // 1. Add subscription activities (new subscriptions)
    subscriptions.forEach(sub => {
      const startDate = new Date(sub.startDate);
      const timeDiff = now - startDate;
      const isRecent = timeDiff < (30 * 24 * 60 * 60 * 1000); // Last 30 days
      
      if (isRecent) {
        activities.push({
          name: sub.client?.name || "Client",
          action: `started ${sub.plan?.name} plan`,
          time: getTimeAgo(startDate),
          avatar: sub.client?.name?.charAt(0).toUpperCase() || "C",
          color: "#6366f1",
          type: "subscription",
          date: startDate,
          plan: sub.plan?.name,
          price: sub.plan?.price
        });
      }
    });
    
    // 2. Add client activities (new clients)
    clients.forEach(client => {
      const joinDate = new Date(client.joinDate);
      const timeDiff = now - joinDate;
      const isRecent = timeDiff < (30 * 24 * 60 * 60 * 1000); // Last 30 days
      
      if (isRecent) {
        activities.push({
          name: client.name,
          action: "joined as new client",
          time: getTimeAgo(joinDate),
          avatar: client.name?.charAt(0).toUpperCase() || "C",
          color: "#8b5cf6",
          type: "client",
          date: joinDate,
          email: client.email,
          phone: client.phone
        });
      }
    });
    
    // 3. Add expiring subscriptions (within next 7 days)
    subscriptions.forEach(sub => {
      if (sub.endDate && sub.status === "ACTIVE") {
        const endDate = new Date(sub.endDate);
        const daysUntilEnd = Math.ceil((endDate - now) / (1000 * 60 * 60 * 24));
        
        if (daysUntilEnd >= 0 && daysUntilEnd <= 7) {
          activities.push({
            name: sub.client?.name || "Client",
            action: `subscription expires in ${daysUntilEnd} days`,
            time: `expires ${daysUntilEnd === 0 ? 'today' : `in ${daysUntilEnd} days`}`,
            avatar: "⚠️",
            color: "#f59e0b",
            type: "warning",
            date: endDate,
            daysLeft: daysUntilEnd
          });
        }
      }
    });
    
    // 4. Add subscription renewals (if you have renewal date or within last 7 days)
    subscriptions.forEach(sub => {
      if (sub.endDate && sub.status === "ACTIVE") {
        const endDate = new Date(sub.endDate);
        const daysSinceEnd = Math.floor((now - endDate) / (1000 * 60 * 60 * 24));
        
        // If subscription was renewed in the last 7 days
        if (daysSinceEnd >= 0 && daysSinceEnd <= 7 && daysSinceEnd < 30) {
          activities.push({
            name: sub.client?.name || "Client",
            action: `renewed ${sub.plan?.name} plan`,
            time: `${daysSinceEnd} days ago`,
            avatar: "🔄",
            color: "#10b981",
            type: "renewal",
            date: endDate
          });
        }
      }
    });
    
    // Sort by date (most recent first)
    activities.sort((a, b) => b.date - a.date);
    
    // Return last 15 activities
    return activities.slice(0, 15);
  };

  // Helper function to get time ago string
  const getTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - date) / 1000);
    
    if (seconds < 10) return "just now";
    if (seconds < 60) return `${seconds} seconds ago`;
    
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
    
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
    
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`;
    
    const weeks = Math.floor(days / 7);
    if (weeks < 4) return `${weeks} week${weeks === 1 ? '' : 's'} ago`;
    
    const months = Math.floor(days / 30);
    return `${months} month${months === 1 ? '' : 's'} ago`;
  };


  return (
    <div className="root">

      {/* Main content */}
      <div className="main">
        {/* Top bar */}
        <div className="topbar">
          <div className="search-box">
            <span className="search-icon">🔍</span>
            <input
              className="search-input"
              type="text"
              placeholder="Search..."
            />
          </div>
          <div className="topbar-right">
            <div className="notif-btn">
              🔔
              <span className="notif-dot" />
            </div>
            <div className="admin-btn">
              <div className="admin-avatar">👤</div>
              <span className="admin-label">Admin</span>
              <span style={{ color: "#aaa", fontSize: 12 }}>▾</span>
            </div>
          </div>
        </div>

        {/* Stat cards */}
        <div className="stats-row">
          {[
            {
              label: "Total Clients",
              value: clients.length,
              sub: "+ 1.25%",
              subColor: "#22d3ee",
              chartColor: "#22d3ee",
              data: miniData,
            },
            {
              label: "Active Subscriptions",
              value: activeSubscriptions.length,
              sub: null,
              chartColor: "#a78bfa",
              data: miniData,
            },
            {
              label: "Monthly Revenue",
              value: `${income} DT`,
              sub: null,
              chartColor: "#22d3ee",
              data: miniData,
            },
            {
              label: "Expiring Memberships",
              value: expiredSubscriptions.length,
              sub: "",
              subColor: "#f87171",
              chartColor: "#f87171",
              data: miniDataRed,
            },
          ].map((card) => (
            <div key={card.label} className="stat-card">
              <div className="stat-card-top">
                <span className="stat-label">{card.label}</span>
                <span className="stat-menu">⋯</span>
              </div>
              <div className="stat-value-row">
                <span className="stat-value">{card.value}</span>
                {card.sub && (
                  <span className="stat-sub" style={{ color: card.subColor }}>
                    {card.sub}
                  </span>
                )}
              </div>
              <div style={{ marginTop: 4 }}>
                <MiniChart data={card.data} color={card.chartColor} />
              </div>
            </div>
          ))}
        </div>

        {/* Middle row */}
        <div className="middle-row">
          {/* Area chart */}
          <div className="chart-card">
            <div className="chart-header">
              <span className="chart-title">Client Growth & Attendance</span>
              <button className="dropdown-btn">Past months ▾</button>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={clientGrowthData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradClients" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradAttendance" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#818cf8" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#818cf8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="month"
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  domain={[0, 100]}
                  ticks={[0, 25, 50, 75, 100]}
                />
                <Tooltip
                  contentStyle={{
                    background: "#1e293b",
                    border: "1px solid #334155",
                    borderRadius: 8,
                    color: "#e2e8f0",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="clients"
                  stroke="#22d3ee"
                  strokeWidth={2.5}
                  fill="url(#gradClients)"
                  dot={false}
                  activeDot={{ r: 5, fill: "#22d3ee" }}
                />
                <Area
                  type="monotone"
                  dataKey="attendance"
                  stroke="#818cf8"
                  strokeWidth={2.5}
                  fill="url(#gradAttendance)"
                  dot={false}
                  activeDot={{ r: 5, fill: "#818cf8" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Activity Feed */}
          <div className="activity-card">
            <div className="activity-title">Recent Activity Feed</div>
            <div className="activity-list">
              {activityFeed.map((item, i) => (
                <div key={i} className="activity-item">
                  <div
                    className="activity-avatar"
                    style={{ background: item.color }}
                  >
                    {item.type === "payment" ? "💳" : item.avatar}
                  </div>
                  <div>
                    <div className="activity-text">
                      <strong>{item.name}</strong>{" "}
                      <span style={{ color: "#94a3b8" }}>{item.action}</span>
                    </div>
                    <div className="activity-time">{item.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Client List */}
        <div className="table-card">
          <div className="table-header">
            <span className="table-title">Client List Preview</span>
            <button className="show-all-btn">Show All ▾</button>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                {["Client Name", "Email", "Phone", "Status", "Next Payment Date"].map(
                  (h) => (
                    <th key={h}>{h}</th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {clients.map((c, i) => (
                <tr key={i}>
                  <td>
                    <div className="client-name-cell">
                      <div className="table-avatar">
                        {c.name?.charAt(0).toUpperCase()}
                      </div>
                      <span className="client-name">{c.name}</span>
                    </div>
                  </td>
                  <td>{c.email}</td>
                  <td>{c.phone}</td>
                  <td>
                    <span className="badge badge-success">
                      Active
                    </span>
                  </td>
                  <td>
                    {new Date().toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}