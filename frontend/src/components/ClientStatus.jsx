// components/ClientStatus.jsx
import { useState, useEffect } from "react";
import axios from "axios";

export default function ClientStatus({ clientId }) {
  const [status, setStatus] = useState("LOADING...");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const response = await axios.get(`http://localhost:8081/subs/${clientId}`);
        setStatus(response.data.status === "ACTIVE" ? "Active" : "Expired");
      } catch (error) {
        console.error("Error fetching client status:", error);
        setStatus("Expired");
      } finally {
        setLoading(false);
      }
    };

    fetchStatus();
  }, [clientId]);

  if (loading) {
    return <span className="badge badge-loading">Loading...</span>;
  }

  return (
    <span className={`badge ${status === "Active" ? "badge-active" : "badge-expired"}`}>
      {status}
    </span>
  );
}