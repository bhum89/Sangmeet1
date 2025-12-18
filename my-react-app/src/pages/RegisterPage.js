
import React, { useState, useEffect ,useContext} from "react";
import { useNavigate } from "react-router-dom";
import "./RegisterPage.css";
import axios from "axios";
// import VoiceToggleButton from "../components/VoiceToggleButton";
// import { VoiceContext } from "../context/VoiceContext"; 

function RegisterPage() {
  const [formData, setFormData] = useState({
    FullName: "",
    UserName: "",
    Email: "",
    Password: "",
    ConfirmPassword: "",
    CreateProfileFor: "",
    Gender: "",
    Height: "",
    DateOFBirth: "",
    Religion: "",
    Caste: "",
    MaritalStatus: "",
    MotherTongue: "",
    Country: "",
    State: "",
    City: "",
    Pincode: "",
    MobileNumber: "",
    UploadDocument: "",
    EnableParentalVigilance: false,
    ParentEmail: "",
    ParentMobile: "",
  });
  const navigate=useNavigate();
  // const { isVoiceOn, toggleVoice } = useContext(VoiceContext);
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {

    e.preventDefault();
    const { Email, Password, EnableParentalVigilance, ParentEmail, ParentMobile } = formData;


    // if (formData.EnableParentalVigilance) {
    //   if (!formData.ParentEmail?.trim() || !formData.ParentMobile?.trim()) {
    //     alert("Please provide both parental email and mobile number.");
    //     return;
    //   }
    //   if (!/^\S+@\S+\.\S+$/.test(formData.ParentEmail)) {
    //     alert("Please enter a valid parental email.");
    //     return;
    //   }
    //   if (!/^\d{10}$/.test(formData.ParentMobile)) {
    //     alert("Please enter a valid 10-digit parental mobile number.");
    //     return;
    //   }
    // }
    if (formData.Password !== formData.ConfirmPassword) {
      alert("Passwords do not match!");
      return;
    }
    const formDataToSend = {
      email: Email,
      password: Password,
      EnableParentalVigilance,
    };

    if (EnableParentalVigilance) {
      if (!formData.ParentEmail?.trim() || !formData.ParentMobile?.trim()) {
        alert("Please provide both parental email and mobile number.");
        return;
      }
      if (!/^\S+@\S+\.\S+$/.test(formData.ParentEmail)) {
        alert("Please enter a valid parental email.");
        return;
      }
      if (!/^\d{10}$/.test(formData.ParentMobile)) {
        alert("Please enter a valid 10-digit parental mobile number.");
        return;
      }

      formDataToSend.ParentEmail = ParentEmail;
      formDataToSend.ParentMobile = ParentMobile;
    }

     console.log(formDataToSend);


     if (!formData.EnableParentalVigilance) {
      delete formData.ParentEmail;
      delete formData.ParentMobile;
    }
  

    try {
      const response = await axios.post('http://localhost:7400/auth/register', formData);
      console.log(response.data) ;
      if (response.success) {
        alert("Registration failed");
      } else{
        alert(response.message||"Registration sucessfull");
        navigate("/sign");
      }
    } catch (error) {
      console.error(error.response?.data||error.message);
      alert("Error during registration");
    }
  };

  // useEffect(() => {
  //   if (!isVoiceOn) return; 
  //   const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
  //   recognition.continuous = true;
  //   recognition.lang = "en-US";

  //   recognition.onresult = (event) => {
  //     const transcript = event.results[event.resultIndex][0].transcript.toLowerCase();
  //     console.log("Voice Input:", transcript);

  //     // Map voice commands to fields
  //     const updateField = (fieldName, phrase) => {
  //       if (transcript.includes(phrase)) {
  //         const value = transcript.split(phrase)[1]?.trim();
  //         if (value) {
  //           setFormData((prev) => ({
  //             ...prev,
  //             [fieldName]: value,
  //           }));
  //         }
  //       }
  //     };

  //     updateField("FullName", "my name is");
  //     updateField("UserName", "my username is");
  //     updateField("Email", "my email is");
  //     updateField("Password", "my password is");
  //     updateField("ConfirmPassword", "confirm password is");
  //     updateField("MobileNumber", "my mobile number is");
  //     updateField("Height", "my height is");
  //     updateField("Religion", "my religion is");
  //     updateField("Caste", "my caste is");
  //     updateField("DateOFBirth", "my date of birth is");
  //     updateField("City", "i live in");
  //     updateField("State", "my state is");
  //     updateField("Country", "my country is");
  //     updateField("Pincode", "my pincode is");
  //   };

  //   recognition.onerror = (event) => {
  //     console.error("Error occurred in recognition: ", event.error);
  //   };

  //   recognition.onend = () => {
  //     console.log("Voice recognition stopped.");
  //   };

  //   recognition.start();

  //   return () => {
  //     recognition.stop();
  //   };
  // }, []);

  return (
    <div className="register-page">
      <div className="rheader">
        <h2>Register Here</h2>
      </div>

      <form className="register-form" onSubmit={handleSubmit}>
        {/* Full Name */}
        <div className="form-group">
          <label>Full Name</label>
          <input
            type="text"
            name="FullName"
            value={formData.FullName}
            onChange={handleChange}
            required
          />
        </div>

        {/* Username */}
        <div className="form-group">
          <label>Username</label>
          <input
            type="text"
            name="UserName"
            value={formData.UserName}
            onChange={handleChange}
            required
          />
        </div>

        {/* Email */}
        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            name="Email"
            value={formData.Email}
            onChange={handleChange}
            required
          />
        </div>

        {/* Password */}
        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            name="Password"
            value={formData.Password}
            onChange={handleChange}
            required
          />
        </div>

        {/* Confirm Password */}
        <div className="form-group">
          <label>Confirm Password</label>
          <input
            type="password"
            name="ConfirmPassword"
            value={formData.ConfirmPassword}
            onChange={handleChange}
            required
          />
        </div>

        {/* Create Profile For */}
        <div className="form-group">
          <label>Create Profile For</label>
          <input
            type="text"
            name="CreateProfileFor"
            value={formData.CreateProfileFor}
            onChange={handleChange}
            required
          />
        </div>

        {/* Gender */}
        {/* <div className="form-group">
          <label>Gender</label>
          <input
            type="text"
            name="Gender"
            value={formData.Gender}
            onChange={handleChange}
            required
          />
        </div> */}
<div className="form-group">
  <label>Gender</label>
  <select
    name="Gender"
    value={formData.Gender}
    onChange={handleChange}
    required
  >
    <option value="">Select Gender</option>
    <option value="Male">Male</option>
    <option value="Female">Female</option>
    <option value="Other">Other</option>
  </select>
</div>
        {/* Height */}
        <div className="form-group">
          <label>Height</label>
          <input
            type="text"
            name="Height"
            value={formData.Height}
            onChange={handleChange}
            required
          />
        </div>

        {/* Date of Birth */}
        <div className="form-group">
          <label>Date of Birth</label>
          <input
            type="date"
            name="DateOFBirth"
            value={formData.DateOFBirth}
            onChange={handleChange}
            required
          />
        </div>

        {/* Religion */}
        <div className="form-group">
          <label>Religion</label>
          <input
            type="text"
            name="Religion"
            value={formData.Religion}
            onChange={handleChange}
            required
          />
        </div>

        {/* Caste */}
        <div className="form-group">
          <label>Caste</label>
          <input
            type="text"
            name="Caste"
            value={formData.Caste}
            onChange={handleChange}
            required
          />
        </div>

        {/* Marital Status */}
        <div className="form-group">
          <label>Marital Status</label>
          <input
            type="text"
            name="MaritalStatus"
            value={formData.MaritalStatus}
            onChange={handleChange}
            required
          />
        </div>

        {/* Mother Tongue */}
        <div className="form-group">
          <label>Mother Tongue</label>
          <input
            type="text"
            name="MotherTongue"
            value={formData.MotherTongue}
            onChange={handleChange}
            required
          />
        </div>

        {/* Country */}
        <div className="form-group">
          <label>Country</label>
          <input
            type="text"
            name="Country"
            value={formData.Country}
            onChange={handleChange}
            required
          />
        </div>

        {/* State */}
        <div className="form-group">
          <label>State</label>
          <input
            type="text"
            name="State"
            value={formData.State}
            onChange={handleChange}
            required
          />
        </div>

        {/* City */}
        <div className="form-group">
          <label>City</label>
          <input
            type="text"
            name="City"
            value={formData.City}
            onChange={handleChange}
            required
          />
        </div>

        {/* Pincode */}
        <div className="form-group">
          <label>Pincode</label>
          <input
            type="text"
            name="Pincode"
            value={formData.Pincode}
            onChange={handleChange}
            required
          />
        </div>

        {/* Mobile Number */}
        <div className="form-group">
          <label>Mobile Number</label>
          <input
            type="tel"
            name="MobileNumber"
            value={formData.MobileNumber}
            onChange={handleChange}
            required
          />
        </div>

        {/* Upload Document */}
        <div className="form-group">
          <label>Upload Document</label>
          <input
            type="file"
            name="UploadDocument"
            onChange={handleChange}
          />
        </div>

        {/* Enable Parental Vigilance */}
        <div className="form-group">
          <label>Enable Parental Vigilance?</label>
          <input
            type="checkbox"
            name="EnableParentalVigilance"
            checked={formData.EnableParentalVigilance}
            onChange={handleChange}
          />
        </div>

        {/* Parent Email and Mobile - Conditional */}
        {formData.EnableParentalVigilance && (
          <>
            <div className="form-group">
              <label>Parent Email</label>
              <input
                type="email"
                name="ParentEmail"
                value={formData.ParentEmail}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Parent Mobile Number</label>
              <input
                type="tel"
                name="ParentMobile"
                value={formData.ParentMobile}
                onChange={handleChange}
                required
              />
            </div>
          </>
        )}

        {/* Submit Button */}
        {/* <button type="submit" className="pvbutton"  onClick="handle"disabled={isSubmitting}>
          {isSubmitting ? "Registering..." : "Register"}
        </button> */}
        <button type="submit"  className="pvbutton" onClick={handleSubmit}>Register</button >
      </form>
    </div>
  );
}

export default RegisterPage;
