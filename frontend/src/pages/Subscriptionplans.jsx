import { useState, useEffect } from "react";
import axios from "axios";
import "../styles/Subscriptionplans.css";

export default function SubscriptionPlans() {
  const [plans, setPlans] = useState([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    duration_days: ""
  });

  const myId = JSON.parse(localStorage.getItem("user"))?.id;

  const api = axios.create({
    baseURL: "http://localhost:8081",
    headers: {
      "Content-Type": "application/json",
    },
  });

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      setLoading(true);
      // GET /plans/user/{userId} - matches your backend
      const response = await api.get(`/plans/user/${myId}`);
      setPlans(response.data);
      
    } catch (error) {
      setError("Failed to load plans");
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingPlan(null);
    setFormData({
      name: "",
      price: "",
      duration_days: ""
    });
    setShowModal(true);
  };

  const handleEdit = (plan) => {
    setEditingPlan(plan);
    setFormData({
      name: plan.name || "",
      price: plan.price?.toString() || "",
      duration_days: plan.duration_days?.toString() || ""
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this plan?")) {
      try {
        // DELETE /plans/{id} - matches your backend
        await api.delete(`/plans/${id}`);
        setPlans(plans.filter(p => p.id !== id));
        alert("Plan deleted successfully!");
      } catch (error) {
        console.error("Error deleting plan:", error);
        alert(error.response?.data?.message || "Failed to delete plan");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    
    if (!formData.name || !formData.price || !formData.duration_days) {
      setError("Please fill in all fields");
      return;
    }

    const planData = {
      name: formData.name,
      price: parseFloat(formData.price),
      duration_days: parseInt(formData.duration_days),
      user: { id: myId }
    };

    try {
      let response;
      
      if (editingPlan) {
        // PUT /plans/{id} - matches your backend
        response = await api.put(`/plans/${editingPlan.id}`, {
          name: formData.name,
          price: parseFloat(formData.price),
          duration_days: parseInt(formData.duration_days),

        });
        setPlans(plans.map(p => p.id === editingPlan.id ? response.data : p));
        alert("Plan updated successfully!");
      } else {
        // POST /plans/user - matches your backend
        response = await api.post("/plans/user", planData);
        setPlans([...plans, response.data]);
        alert("Plan added successfully!");
      }
      
      setShowModal(false);
      setEditingPlan(null);
      setFormData({
        name: "",
        price: "",
        duration_days: ""
      });
      
    } catch (error) {
      console.error("Error saving plan:", error);
      if (error.response) {
        console.error("Response data:", error.response.data);
        console.error("Response status:", error.response.status);
        setError(error.response.data?.message || `Server error: ${error.response.status}`);
      } else if (error.request) {
        setError("Cannot connect to server");
      } else {
        setError("Failed to save plan");
      }
    }
  };

  const filtered = plans.filter((p) =>
    p.name?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return <div className="loading">Loading plans...</div>;
  }

  return (
    <div className="plans-container">
      {/* Modal for Add/Edit */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingPlan ? "Edit Plan" : "Add New Plan"}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            
            <form onSubmit={handleSubmit}>
              {error && <div className="form-error">{error}</div>}
              
              <div className="form-group">
                <label>Plan Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  required
                  placeholder="e.g., Monthly Plan"
                />
              </div>

              <div className="form-group">
                <label>Price</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({...formData, price: e.target.value})}
                  required
                  placeholder="e.g., 49.99"
                />
              </div>

              <div className="form-group">
                <label>Duration (days)</label>
                <input
                  type="number"
                  value={formData.duration_days}
                  onChange={(e) => setFormData({...formData, duration_days: e.target.value})}
                  required
                  placeholder="e.g., 30"
                />
              </div>

              <div className="modal-actions">
                <button type="button" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit">{editingPlan ? "Update" : "Create"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Subscription Plans</span>
          <button className="add-btn" onClick={handleAdd}>
            <span>+</span> Add New Plan
          </button>
        </div>

        <div className="filters-row">
          <div className="filter-search">
            <span className="search-icon">🔍</span>
            <input
              className="filter-input"
              type="text"
              placeholder="Search Plans"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="plans-grid">
          {filtered.length === 0 ? (
            <div className="no-plans">No plans found</div>
          ) : (
            filtered.map((plan) => (
              <div key={plan.id} className="plan-card">
                <div className="plan-name">{plan.name}</div>
                <div className="plan-price">
                  ${plan.price}
                  <span className="period">/month</span>
                </div>
                <div className="plan-duration">{plan.duration_days} days</div>
                <div className="card-actions">
                  <button className="action-btn edit" onClick={() => handleEdit(plan)}>✏️</button>
                  <button className="action-btn delete" onClick={() => handleDelete(plan.id)}>🗑</button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}