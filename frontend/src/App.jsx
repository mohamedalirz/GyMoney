import { BrowserRouter as Router, Routes, Route, useNavigate } from "react-router-dom";
import './App.css';
import GymMoneyLogin from './pages/GymMoneyLogin';
import Main from './components/Main';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<GymMoneyLogin />} />
        <Route path="/main/*" element={<Main />} />
      </Routes>
    </Router>
  );
}

export default App;