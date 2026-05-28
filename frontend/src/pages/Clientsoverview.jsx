import { useState, useEffect } from "react";
import axios from "axios";
import ClientStatus from "../components/ClientStatus";
import "../styles/Clientsoverview.css";


export default function ClientsOverview() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [clients, setClients] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [loading, setLoading] = useState(false);
  const [plans, setPlans] = useState([]); // Using default plans
  const [showPlanSection, setShowPlanSection] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    planId: "",
    planName: "",
    planPrice: ""
  });
  
  const myId = JSON.parse(localStorage.getItem("user"))?.id;
  const user = JSON.parse(localStorage.getItem("user"));

  const api = axios.create({
    baseURL: "http://localhost:8081",
    headers: {
      "Content-Type": "application/json",
    },
  });

  // Fetch clients
  useEffect(() => {
    fetchClients();
    loadPlans(); // Load plans on mount
  }, []);

  useEffect(() => {
    if (editingClient) {
      // Reset plan selection when editing
      setFormData(prev => ({
        ...prev,
        planId: "",
        planName: "",
        planPrice: ""
      }));
    }
  }, [editingClient]);

  const fetchClients = async () => {
    try {
      setLoading(true);
      const response = await axios.get("http://localhost:8081/clients");
      const myClients = response.data.filter((c) => c.user.id === myId);
      setClients(myClients);
    } catch (error) {
      console.error("Error fetching clients:", error);
    } finally {
      setLoading(false);
    }
  };

  const filtered = clients.filter((c) => {
    const matchSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search);
    const matchStatus = statusFilter === "All" || c.status === statusFilter;
    return matchSearch && matchStatus;
  });

  // Add Client
  const handleAdd = () => {
    setEditingClient(null);
    setFormData({
      name: "",
      email: "",
      phone: "",
      planId: "",
      planName: "",
      planPrice: ""
    });
    setShowPlanSection(true);
    setShowModal(true);
  };

  // Edit Client
  const handleEdit = (client) => {
    setEditingClient(client);
    setFormData({
      name: client.name,
      email: client.email,
      phone: client.phone,
      planId: "",
      planName: "",
      planPrice: ""
    });
    setShowPlanSection(true);
    setShowModal(true);
  };

  // Delete Client
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this client?")) {
      try {
        await axios.delete(`http://localhost:8081/clients/${id}`);
        setClients((prev) => prev.filter((c) => c.id !== id));
        alert("Client deleted successfully!");
      } catch (error) {
        console.error("Error deleting client:", error);
        alert("Failed to delete client");
      }
    }
  }; 

  // Submit Form (Add or Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      let savedClient;
      
      if (editingClient) {
        // Update existing client
        const response = await axios.put(`http://localhost:8081/clients/${editingClient.id}`, {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
        });
        savedClient = response.data;
        setClients([...clients, savedClient]);
        alert("Client updated successfully!");
      } else {
        // Add new client
        const response = await axios.post("http://localhost:8081/clients", {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          user: { id: myId },
        });
        savedClient = response.data;
        setClients([...clients, savedClient]);
        alert("Client added successfully!");
      }
      
      // If a plan was selected, assign it to the client
      if (formData.planId && savedClient) {
        await assignPlanToClient(savedClient.id);
      }
      
      setShowModal(false);
      setEditingClient(null);
      fetchClients(); // Refresh list
      
    } catch (error) {
      console.error("Error saving client:", error);
      alert(error.response?.data?.message || "Failed to save client");
    }
  };

  // Function to assign plan to client
  const assignPlanToClient = async (clientId) => {
    if (!formData.planId) {
      return;
    }

    try {
      const selectedPlan = plans.find(p => p.id === parseInt(formData.planId));
      
      const subscriptionData = {
        client: { id: clientId },
        plan: { id: parseInt(formData.planId) },
        status: "ACTIVE",
        userId: myId,
      };

      await axios.post("http://localhost:8081/subs", subscriptionData);
      alert(`Plan ${selectedPlan.name} assigned successfully!`);
      
    } catch (error) {
      console.error("Error assigning plan:", error);
      alert("Client saved but failed to assign plan. You can assign a plan later.");
    }
  };

  const loadPlans = async () => {
    try {
      const response = await axios.get(`http://localhost:8081/plans/user/${myId}`);
      setPlans(response.data);
      
    } catch (error) {
      console.error("Error loading plans:", error);
    }
  };

  // Handle plan selection
  const handlePlanChange = (e) => {
    const planId = e.target.value;
    if (planId) {
      const selectedPlan = plans.find(p => p.id === parseInt(planId));
      setFormData({
        ...formData,
        planId: planId,
        planName: selectedPlan?.name,
        planPrice: selectedPlan?.price
      });
    } else {
      setFormData({
        ...formData,
        planId: "",
        planName: "",
        planPrice: ""
      });
    }
  };

  // Generate random color for avatar
  const getRandomColor = () => {
    const colors = ["#6366f1", "#8b5cf6", "#06b6d4", "#f59e0b", "#10b981", "#ef4444"];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  return (
    <div className="clients-container">
      {/* Modal for Add/Edit */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingClient ? "Edit Client" : "Add New Client"}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  required
                  placeholder="Enter client name"
                />
              </div>

              <div className="form-group">
                <label>Email Address *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  required
                  placeholder="client@example.com"
                />
              </div>

              <div className="form-group">
                <label>Phone Number *</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  required
                  placeholder="(123) 456-7890"
                />
              </div>

              {/* Plan Selection Section - Shows for both Add and Edit */}
              {showPlanSection && (
                <div className="form-group plan-section">
                  <label>Assign Plan (Optional)</label>
                  <div className="plan-selector">
                    <select
                      value={formData.planId}
                      onChange={handlePlanChange}
                      className="plan-select"
                    >
                      <option value="">-- Select a plan (optional) --</option>
                      {plans.map(plan => (
                        <option key={plan.id} value={plan.id}>
                          {plan.name} - {plan.price} {plan.period}
                        </option>
                      ))}
                    </select>
                    
                    {/* New Plan Preview */}
                    {formData.planId && (
                      <div className="new-plan-preview">
                        <div className="preview-header">
                          <span>📋 Plan to Assign</span>
                        </div>
                        <div className="preview-details">
                          <div className="preview-item">
                            <strong>Plan:</strong> {formData.planName}
                          </div>
                          <div className="preview-item">
                            <strong>Price:</strong> {formData.planPrice}
                          </div>
                          <div className="preview-item">
                            <strong>Duration:</strong> {plans.find(p => p.id === parseInt(formData.planId))?.duration_days || 30} days
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="modal-actions">
                <button type="button" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit">
                  {editingClient ? "Update Client" : "Create Client"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Card */}
      <div className="card">
        {/* Header */}
        <div className="card-header">
          <span className="card-title">Clients Overview</span>
          <button className="add-btn" onClick={handleAdd}>
            <span>+</span> Add Client
          </button>
        </div>

        {/* Filters */}
        <div className="filters-row">
          <div className="filter-search">
            <span className="search-icon">🔍</span>
            <input
              className="filter-input"
              type="text"
              placeholder="Search..."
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
            <option value="Active">Active</option>
            <option value="Expired">Expired</option>
          </select>
          <select className="select">
            <option>Sort by Join Date</option>
            <option>Newest First</option>
            <option>Oldest First</option>
          </select>
          <select className="select">
            <option>Sort by Name</option>
            <option>A to Z</option>
            <option>Z to A</option>
          </select>
        </div>

        {/* Table */}
        {loading ? (
          <div className="loading">Loading clients...</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                {["Client Name", "Phone", "Email", "Join Date", "Status", "Actions"].map((h) => (
                  <th key={h} className="th">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="6" className="no-data">
                    No clients found
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.id} className="tr">
                    <td className="td">
                      <div className="client-cell">
                        <div className="avatar" style={{ background: c.color || getRandomColor() }}>
                          {c.avatar || c.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="client-name">{c.name}</span>
                      </div>
                    </td>
                    <td className="td">{c.phone}</td>
                    <td className="td">{c.email}</td>
                    <td className="td">{formatDate(c.joinDate)}</td>
                    <td className="td">
                      <ClientStatus clientId={c.id} />
                    </td>
                    <td className="td">
                      <div className="actions">
                        <button
                          className="icon-btn edit"
                          onClick={() => handleEdit(c)}
                          title="Edit"
                        >
                          ✏️
                        </button>
                        <button
                          className="icon-btn delete"
                          onClick={() => handleDelete(c.id)}
                          title="Delete"
                        >
                          🗑
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}