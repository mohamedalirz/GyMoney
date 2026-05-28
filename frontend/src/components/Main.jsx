import { Routes, Route } from "react-router-dom";
import Sidebar from "./Sidebar";
import GymMoneyDashboard from "../pages/GymMoneyDashboard";
import ClientsOverview from "../pages/Clientsoverview";
import SubscriptionPlans from "../pages/Subscriptionplans";
import SubscriptionsOverview from "../pages/Subscriptionsoverview";

export default function Main() {
  return (
    <div className="root">
      <Sidebar />
      <div className="main">
        <Routes>
          <Route index element={<GymMoneyDashboard />} />
          <Route path="dashboard" element={<GymMoneyDashboard />} />
          <Route path="clients" element={<ClientsOverview />} />
          <Route path="plans" element={<SubscriptionPlans />} />
          <Route path="subscriptions" element={<SubscriptionsOverview />} />
          <Route path="settings" element={<div>Settings Page</div>} />
        </Routes>
      </div>
    </div>
  );
}