import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../styles/GyMoneyLogin.css";

function MailIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8">
      <rect x="2" y="4" width="20" height="16" rx="3"/>
      <path d="M2 7l10 7 10-7"/>
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8">
      <rect x="5" y="11" width="14" height="10" rx="2"/>
      <path d="M8 11V7a4 4 0 018 0v4"/>
    </svg>
  );
}

function UserIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
      <circle cx="12" cy="7" r="4"/>
    </svg>
  );
}

function EyeIcon({ open }) {
  return open ? (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  ) : (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  );
}

function SparkIcon() {
  return (
    <svg className="gm-spark" width="20" height="20" viewBox="0 0 20 20" fill="none">
      <path d="M10 0l2 8 8 2-8 2-2 8-2-8-8-2 8-2z" fill="#5bc8f5"/>
    </svg>
  );
}

export default function GymMoneyLogin() {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [visible, setVisible] = useState(false);
  
  // Registration states
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showRegPw, setShowRegPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loginData, setLoginData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 80);

    return () => clearTimeout(t);
  }, []);

  const handleLogin = async (e) => {
  e.preventDefault();
  setError("");
  
  try {
    // Get all users first
    const response = await axios.get("http://localhost:8081/users");
    const users = response.data;
    
    // Find user with matching email and password
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
      console.log("User found:", user);
      setLoginData(user);
      localStorage.setItem("user", JSON.stringify(user));
      navigate("/main"); // Navigate to main after login
    } else {
      setError("Invalid email or password");
    }
    
  } catch(err) {
    console.error("Error:", err);
    setError("Login failed");
  }
};

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    
    // Validation
    if (!firstName || !lastName || !regEmail || !regPassword || !confirmPassword) {
      setError("Please fill in all fields");
      return;
    }
    
    if (regPassword.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    
    if (regPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    
    if (!regEmail.includes("@") || !regEmail.includes(".")) {
      setError("Please enter a valid email address");
      return;
    }

    try{
        const response = axios.post("http://localhost:8081/users", { email:regEmail, password:regPassword, role:"ADMIN" });
        console.log(response.data);
        localStorage.setItem("user", JSON.stringify(response.data));

    }catch(err){
        console.error("Error:", err);
        setError("Registration failed");
    }
    
    
    setSuccess("Account created successfully! Please login.");
    
    // Clear form
    setFirstName("");
    setLastName("");
    setRegEmail("");
    setRegPassword("");
    setConfirmPassword("");
    
    // Switch back to login after 2 seconds
    setTimeout(() => {
      setIsLoginMode(true);
      setSuccess("");
      setEmail(regEmail); // Pre-fill email in login form
    }, 2000);
  };

  const switchToRegister = () => {
    setIsLoginMode(false);
    setError("");
    setSuccess("");
  };

  const switchToLogin = () => {
    setIsLoginMode(true);
    setError("");
    setSuccess("");
  };

  const handleForgotPassword = () => {
    alert("Password reset link will be sent to your email.");
    // Implement forgot password logic here
  };

  return (
    <>
      
      <div className="gm-page">
        <div className="gm-container">

          {/* Hero */}
          <div className="gm-hero">
            <div className="gm-hero-overlay" />
            <div className={`gm-hero-content ${visible ? "visible" : ""}`}>
              <p className="gm-brand">GymMoney.</p>
              <p className="gm-tagline">Manage Smarter.<br />Grow Faster.</p>
            </div>
          </div>

          {/* Login/Register Panel */}
          <div className="gm-panel">
            <div className="gm-blob gm-blob-1" />
            <div className="gm-blob gm-blob-2" />

            <div className={`gm-card ${visible ? "visible" : ""}`}>
              {isLoginMode ? (
                // Login Form
                <>
                  <h1 className="gm-card-title">Login</h1>
                  
                  {error && <div className="gm-error">{error}</div>}
                  
                  <div className="gm-field">
                    <label className="gm-label">Email Address</label>
                    <div className="gm-input-wrap">
                      <span className="gm-input-icon"><MailIcon /></span>
                      <input
                        className="gm-input"
                        type="email"
                        placeholder="Email Address"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        autoComplete="email"
                      />
                    </div>
                  </div>

                  <div className="gm-field">
                    <label className="gm-label">Password</label>
                    <div className="gm-input-wrap">
                      <span className="gm-input-icon"><LockIcon /></span>
                      <input
                        className="gm-input"
                        type={showPw ? "text" : "password"}
                        placeholder="Password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        autoComplete="current-password"
                      />
                      <button
                        type="button"
                        className="gm-eye-btn"
                        onClick={() => setShowPw(v => !v)}
                        aria-label={showPw ? "Hide password" : "Show password"}
                      >
                        <EyeIcon open={showPw} />
                      </button>
                    </div>
                  </div>

                  <button className="gm-btn" onClick={handleLogin}>
                    Login
                  </button>

                  <div className="gm-links">
                    <button className="gm-link" onClick={handleForgotPassword}>
                      Forgot Password?
                    </button>
                    <button className="gm-link" onClick={switchToRegister}>
                      Create account
                    </button>
                  </div>
                </>
              ) : (
                // Registration Form
                <>
                  <h1 className="gm-card-title">Create Account</h1>
                  
                  {error && <div className="gm-error">{error}</div>}
                  {success && <div className="gm-success">{success}</div>}
                  
                  <div className="gm-name-row">
                    <div className="gm-field">
                      <label className="gm-label">First Name</label>
                      <div className="gm-input-wrap">
                        <span className="gm-input-icon"><UserIcon /></span>
                        <input
                          className="gm-input"
                          type="text"
                          placeholder="First Name"
                          value={firstName}
                          onChange={e => setFirstName(e.target.value)}
                        />
                      </div>
                    </div>
                    
                    <div className="gm-field">
                      <label className="gm-label">Last Name</label>
                      <div className="gm-input-wrap">
                        <input
                          className="gm-input"
                          type="text"
                          placeholder="Last Name"
                          value={lastName}
                          onChange={e => setLastName(e.target.value)}
                          style={{ paddingLeft: "15px" }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="gm-field">
                    <label className="gm-label">Email Address</label>
                    <div className="gm-input-wrap">
                      <span className="gm-input-icon"><MailIcon /></span>
                      <input
                        className="gm-input"
                        type="email"
                        placeholder="Email Address"
                        value={regEmail}
                        onChange={e => setRegEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="gm-field">
                    <label className="gm-label">Password</label>
                    <div className="gm-input-wrap">
                      <span className="gm-input-icon"><LockIcon /></span>
                      <input
                        className="gm-input"
                        type={showRegPw ? "text" : "password"}
                        placeholder="Password (min. 6 characters)"
                        value={regPassword}
                        onChange={e => setRegPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        className="gm-eye-btn"
                        onClick={() => setShowRegPw(v => !v)}
                      >
                        <EyeIcon open={showRegPw} />
                      </button>
                    </div>
                  </div>

                  <div className="gm-field">
                    <label className="gm-label">Confirm Password</label>
                    <div className="gm-input-wrap">
                      <span className="gm-input-icon"><LockIcon /></span>
                      <input
                        className="gm-input"
                        type={showConfirmPw ? "text" : "password"}
                        placeholder="Confirm Password"
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        className="gm-eye-btn"
                        onClick={() => setShowConfirmPw(v => !v)}
                      >
                        <EyeIcon open={showConfirmPw} />
                      </button>
                    </div>
                  </div>

                  <button className="gm-btn" onClick={handleRegister}>
                    Create Account
                  </button>

                  <div className="gm-links">
                    <button className="gm-link" onClick={switchToLogin}>
                      Already have an account? Login
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}