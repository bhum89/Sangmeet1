
import React, { useState, useRef, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./sign.css";

const Sign = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false);

  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  useEffect(() => {
    if (!isVoiceEnabled) {
      window.speechSynthesis.cancel(); // stop speaking if voice is turned off
    }
  }, [isVoiceEnabled]);

  const speak = (text) => {
    if (isVoiceEnabled) {
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.cancel(); // stop any previous speech
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSignIn = async () => {
    if (!email || !password) {
      alert("Please fill in both fields.");
      return;
    }

    try {
      const response = await fetch("http://localhost:7400/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ Email: email, Password: password }),
      });

      const data = await response.json();
      console.log("API Response:", data);

      if (response.ok && data.success) {
        localStorage.setItem("Token", data.token);
        localStorage.setItem("userEmail", email);
        console.log("Navigating to:", data.redirectTo);
        navigate(data.redirectTo);
      } else {
        alert(data?.message || "Login failed");
      }
    } catch (err) {
      console.error("Login error:", err);
      alert("An error occurred during login. Please try again.");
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
            Don’t have an account? <Link to="/register">Create an account</Link>
          </p>

          {/* Toggle Button */}
          <div className="toggle-container">
            <label className="switch">
              <input
                type="checkbox"
                checked={isVoiceEnabled}
                onChange={() => setIsVoiceEnabled(!isVoiceEnabled)}
              />
              <span className="slider round"></span>
            </label>
            <span className="toggle-text">{isVoiceEnabled ? "Voice On" : "Voice Off"}</span>
          </div>

          <div className="input-group">
            <label htmlFor="email">Email:</label>
            <input
              id="email"
              type="text"
              placeholder="Enter your email"
              value={email}
              ref={emailRef}
              onFocus={() => speak("Please enter your email")}
              onChange={(e) => setEmail(e.target.value)}
            />
            <span className="icon">👤</span>
          </div>

          <div className="input-group">
            <label htmlFor="password">Password:</label>
            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              ref={passwordRef}
              onFocus={() => speak("Please enter your password")}
              onChange={(e) => setPassword(e.target.value)}
            />
            <span className="icon">🔒</span>
          </div>

          <div className="form-actions">
            <button
              onClick={handleSignIn}
              className="login-button"
              disabled={!email || !password}
            >
              Sign In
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
            <Link to="/fp">Forgot your password?</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sign;
