import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./sign.css";

const Sign = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const handleSignIn = () => {
    if (!email || !password) {
      alert("Please fill in both fields.");
      return;
    } else {
      navigate("/MyProfile");
    }
  };

  return (
    <div className="page-container">
      <div className="image-section">
        <img src="img11.jpg" alt="Login Visual" />
      </div>
      <div className="login-container">
        <div className="login-box">
          <h2 className="login-title">Log In</h2>
          <p className="signup-text">
            Don’t have an account? <a href="/register">Create an account</a>
          </p>

          <div className="input-group">
            <input
              type="text"
              placeholder="Username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <span className="icon">👤</span>
          </div>

          <div className="input-group">
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <span className="icon">🔒</span>
          </div>

          <div className="form-actions">
            <button onClick={handleSignIn} className="login-button">
              Sign in
            </button>
            <label className="remember">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={() => setRememberMe(!rememberMe)}
              />
              Remember password
            </label>
          </div>

          <div className="forgot-link">
            <a href="/fp">Forget your password?</a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sign;
