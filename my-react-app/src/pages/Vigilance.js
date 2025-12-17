import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Vigilance.css";

export function Vigilance() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ ParentEmail: "", ParentPhoneNumber: "" });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("http://localhost:7400/auth/vigilance", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();
      if (response.ok) {
        alert("Successfully Updated");
        setFormData({ ParentEmail: "", ParentPhoneNumber: "" }); // Clear form after successful submission
        navigate("/sign"); // Redirect user after submission
      } else {
        alert(`Error: ${result.message}`);
      }
    } catch (error) {
      console.error("Error submitting vigilance data:", error);
      alert("Failed to update. Please try again.");
    }
  };

  return (
    <>
      <nav className="navbar">Sangmeet</nav>

      <div className="container">
        <form onSubmit={handleSubmit} className="form">
          <h2 className="title">Permission</h2>
          <div className="input-group">
            <label htmlFor="ParentEmail">Email:</label>
            <input
              type="email"
              id="ParentEmail"
              name="ParentEmail"
              value={formData.ParentEmail}
              onChange={handleChange}
              required
            />
          </div>
          <div className="input-group">
            <label htmlFor="ParentPhoneNumber">Phone Number:</label>
            <input
              type="tel"
              id="ParentPhoneNumber"
              name="ParentPhoneNumber"
              value={formData.ParentPhoneNumber}
              onChange={handleChange}
              required
            />
          </div>
          <button type="submit" className="profile-button">
            Submit
          </button>
        </form>
      </div>
    </>
  );
}

export default Vigilance;
