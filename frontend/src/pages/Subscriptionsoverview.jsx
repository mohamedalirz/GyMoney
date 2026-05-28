import { useState, useEffect } from "react";
import axios from "axios";
import "../styles/Subscriptionsoverview.css";

export default function SubscriptionsOverview() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [clients, setClients] = useState([]);
  const [plans, setPlans] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingSubscription, setEditingSubscription] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    clientId: "",
    planId: "",
    startDate: "",
    endDate: "",
    status: "ACTIVE"
  });

  const api = axios.create({
    baseURL: "http://localhost:8081",
    headers: {
      "Content-Type": "application/json",
    },
  });

  const myId = JSON.parse(localStorage.getItem("user"))?.id;

  // Fetch data on component mount
  useEffect(() => {
    fetchSubscriptions();
    fetchClients();
    fetchPlans();
  }, []);

  // Fetch all subscriptions
  const fetchSubscriptions = async () => {
    try {
      setLoading(true);
      const response = await axios.get("http://localhost:8081/subs");
      const mySubscriptions = response.data.filter(s => s.userId === myId);
      setSubscriptions(mySubscriptions);
    } catch (error) {
      console.error("Error fetching subscriptions:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch clients for dropdown
  const fetchClients = async () => {
    try {
      const response = await axios.get("http://localhost:8081/clients");
      const myClients = response.data.filter(c => c.user.id === myId);
      setClients(myClients);
    } catch (error) {
      console.error("Error fetching clients:", error);
    }
  };

  // Fetch plans for dropdown
  const fetchPlans = async () => {
    try {
      const response = await axios.get(`http://localhost:8081/plans/user/${myId}`);
      setPlans(response.data);
      await checkAndCleanDuplicateSubscriptions();
    } catch (error) {
      console.error("Error fetching plans:", error);
    }
  };

  const checkAndCleanDuplicateSubscriptions = async () => {
  try {
    // Fetch all subscriptions
    const subscriptionsResponse = await api.get("/subs");
    const allSubscriptions = subscriptionsResponse.data;
    
    // Group subscriptions by client ID
    const subscriptionsByClient = {};
    allSubscriptions.forEach(sub => {
      const clientId = sub.client?.id;
      if (clientId) {
        if (!subscriptionsByClient[clientId]) {
          subscriptionsByClient[clientId] = [];
        }
        subscriptionsByClient[clientId].push(sub);
      }
    });
    
    // Check for clients with multiple subscriptions
    const clientsWithMultiplePlans = Object.entries(subscriptionsByClient)
      .filter(([clientId, subs]) => subs.length > 1)
      .map(([clientId, subs]) => ({
        clientId: parseInt(clientId),
        subscriptions: subs,
        count: subs.length
      }));
    
    if (clientsWithMultiplePlans.length > 0) {
      console.log(`Found ${clientsWithMultiplePlans.length} clients with multiple subscriptions:`);
      
      // For each client with multiple plans, keep only the most recent one
      for (const client of clientsWithMultiplePlans) {
        console.log(`Client ${client.clientId} has ${client.count} subscriptions`);
        
        // Sort subscriptions by ID (assuming newer subscriptions have higher IDs)
        // or by startDate if available
        const sortedSubs = client.subscriptions.sort((a, b) => {
          // Sort by ID descending (newer first)
          return b.id - a.id;
        });
        
        // Keep the first (most recent) subscription, delete the rest
        const [keepSubscription, ...subscriptionsToDelete] = sortedSubs;
        
        console.log(`Keeping subscription ${keepSubscription.id}, deleting ${subscriptionsToDelete.length} old ones`);
        
        // Delete old subscriptions
        for (const subToDelete of subscriptionsToDelete) {
          try {
            await api.delete(`/subs/${subToDelete.id}`);
            console.log(`Deleted subscription ${subToDelete.id} for client ${client.clientId}`);
          } catch (deleteError) {
            console.error(`Failed to delete subscription ${subToDelete.id}:`, deleteError);
          }
        }
      }
      
      // Refresh the clients list to show updated status
      await fetchClients();
      
      // Show notification if duplicates were found and cleaned
      if (clientsWithMultiplePlans.length > 0) {
        console.log(`Cleaned up ${clientsWithMultiplePlans.length} clients with duplicate subscriptions`);
      }
    } else {
      console.log("No clients with duplicate subscriptions found");
    }
    
  } catch (error) {
    console.error("Error checking/cleaning duplicate subscriptions:", error);
  }
};


  // Filter subscriptions
  const filtered = subscriptions.filter((s) => {
    const matchSearch =
      s.client?.name?.toLowerCase().includes(search.toLowerCase()) ||
      s.plan?.name?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "All" || s.status === statusFilter;
    return matchSearch && matchStatus;
  });


  // Delete Subscription
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this subscription?")) {
      try {
        await axios.delete(`http://localhost:8081/subs/${id}`);
        setSubscriptions((prev) => prev.filter((s) => s.id !== id));
        alert("Subscription deleted successfully!");
      } catch (error) {
        console.error("Error deleting subscription:", error);
        alert("Failed to delete subscription");
      }
    }
  };

  const getPlanIcon = (planName) => {
    if (planName?.toLowerCase().includes("monthly")) return "📅";
    if (planName?.toLowerCase().includes("3 months")) return "3";
    if (planName?.toLowerCase().includes("vip")) return "✦";
    return "📋";
  };

  // Get plan type class
  const getPlanTypeClass = (planName) => {
    if (planName?.toLowerCase().includes("monthly")) return "monthly";
    if (planName?.toLowerCase().includes("3 months")) return "saver";
    if (planName?.toLowerCase().includes("vip")) return "elite";
    return "default";
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  // Calculate days remaining
  const getDaysRemaining = (endDate) => {
    if (!endDate) return 0;
    const today = new Date();
    const end = new Date(endDate);
    const diffTime = end - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="subscriptions-container">
      
      {/* Outer card */}
      <div className="card">
        {/* Header */}
        <div className="card-header">
          <span className="card-title">Subscriptions Overview</span>
        </div>

        {/* Filters */}
        <div className="filters-row">
          <div className="filter-search">
            <span className="search-icon">🔍</span>
            <input
              className="filter-input"
              type="text"
              placeholder="Search by client or plan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="EXPIRED">Expired</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
          <select className="select">
            <option>Sort by End Date</option>
            <option>Expiring Soon</option>
            <option>Expiring Later</option>
          </select>
        </div>

        {/* Table */}
        {loading ? (
          <div className="loading">Loading subscriptions...</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                {["Client Name", "Plan Name", "Start Date", "End Date", "Status", "Actions"].map(
                  (h) => (
                    <th key={h} className="th">{h}</th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="6" className="no-data">
                    No subscriptions found
                  </td>
                </tr>
              ) : (
                filtered.map((s) => {
                  const daysRemaining = getDaysRemaining(s.endDate);
                  const isExpiringSoon = daysRemaining <= 7 && daysRemaining > 0 && s.status === "ACTIVE";
                  
                  return (
                    <tr key={s.id} className="tr">
                      {/* Client Name */}
                      <td className="td">
                        <div className="client-cell">
                          <div
                            className="avatar"
                            style={{ background: s.client?.color || "#6366f1" }}
                          >
                            {s.client?.avatar || s.client?.name?.charAt(0) || "C"}
                          </div>
                          <span className="client-name">{s.client?.name}</span>
                        </div>
                      </td>

                      {/* Plan Name */}
                      <td className="td">
                        <div className="plan-cell">
                          <div className={`plan-icon ${getPlanTypeClass(s.plan?.name)}`}>
                            {getPlanIcon(s.plan?.name)}
                          </div>
                          <span>{s.plan?.name}</span>
                        </div>
                      </td>

                      {/* Start Date */}
                      <td className="td">{formatDate(s.startDate)}</td>

                      {/* End Date with progress bar */}
                      <td className="td">
                        <div className="end-date-cell">
                          <span className={isExpiringSoon ? "expiring-soon" : ""}>
                            {formatDate(s.endDate)}
                            {isExpiringSoon && ` (${daysRemaining} days left)`}
                          </span>
                          <div
                            className={`progress-bar ${
                              s.status === "ACTIVE" ? "active" : "expired"
                            }`}
                            style={{
                              width: s.status === "ACTIVE" && s.endDate ? 
                                `${Math.max(0, Math.min(100, (daysRemaining / 30) * 100))}%` : 
                                "0%"
                            }}
                          />
                        </div>
                      </td>

                      {/* Status */}
                      <td className="td">
                        <span
                          className={`badge ${
                            s.status === "ACTIVE" ? "badge-active" : 
                            s.status === "EXPIRED" ? "badge-expired" : "badge-cancelled"
                          }`}
                        >
                          {s.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="td">
                        <div className="actions">
                          
                          <button
                            className="action-btn delete"
                            title="Delete"
                            onClick={() => handleDelete(s.id)}
                          >
                            🗑
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}