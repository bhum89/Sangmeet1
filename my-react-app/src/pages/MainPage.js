
import React, { useState } from "react";
import "./MainPage.css";
import { useNavigate } from "react-router-dom"; 
import RegisterPage from "./RegisterPage"; 

function MainPage() {
  const navigate = useNavigate();
  
  
  const handleSignIn1 = () => {
    navigate("/register");
  };

  
  const handleSignIn2 = () => {
    navigate("/sign");
  };

  return (
    <div className="wedding-page">
      
      <header className="header">
        <div className="header-left">
          <span className="sangmeet-text">Sangmeet</span>
        </div>
        <h1 className="logo"></h1>
        <nav className="nav">
          <a onClick={handleSignIn1}>Register</a>
          <a onClick={handleSignIn2}>Login</a>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-overlay">
          <h2 className="hero-text">Your Forever Starts Here</h2>
        </div>
      </section>

      {/* Intro Section */}
      <section className="intro">
        <h3 className="tagline">Where Love Knows No Barriers</h3>
        <p className="description">
          At Sangmeet, we believe that every soul deserves a love story filled
          with warmth, respect, and genuine connection. Designed especially for
          individuals with physical disabilities, our platform creates a safe,
          inclusive space where hearts meet beyond limitations. With care,
          compassion, and community at its core, Sangmeet is here to help you
          find not just a partner—but a companion for life’s journey.
        </p>
      </section>

      {/* How Sangmeet Works Section */}
      <section className="ceremony-block">
        <h1 className="ceremony-heading">How Sangmeet Works</h1>
        <div className="ceremony-section">
          <div className="ceremony-text">
            <h2>Your Journey Begins Here</h2>
            <p>
              Finding a life partner is a meaningful journey, and at Sangmeet,
              we’re here to support that journey every step of the way—especially
              for individuals with physical disabilities. Our platform is designed
              to be inclusive, intuitive, and empowering, making the matchmaking
              process not just accessible, but also thoughtful and safe. Here’s
              how it works:
            </p>

            <p>
              <strong>Create Your Profile:</strong> Start by setting up your personalized
              profile, highlighting your values, preferences, and what you're looking for in a partner.
            </p>

            <p>
              <strong>Smart Matchmaking:</strong> Based on shared interests and compatibility,
              we suggest meaningful matches to help you find someone who truly understands you.
            </p>

            <p>
              <strong>Parental Vigilance Feature:</strong> For families who wish to be involved,
              we offer optional parental access, so parents or guardians can assist and stay informed
              throughout the process.
            </p>

            <p>
              <strong>Chat Options:</strong> Once you're ready, communicate securely using our built-in
              chat system to get to know your matches better in a safe and private environment.
            </p>

            <p>
              <strong>Text-to-Voice Support:</strong> For users with visual impairments or reading challenges,
              Sangmeet reads out important profile content and messages with our built-in text-to-voice feature.
            </p>

            <p>
              <strong>Voice Command Navigation:</strong> Navigate the platform effortlessly using voice commands,
              making it easier for users with limited mobility to explore and interact.
            </p>

            <p>
              At Sangmeet, we believe that everyone deserves a chance at love—and we’re committed to creating a space
              where that connection is just a few steps away.
            </p>
          </div>

          {/* Ceremony Images Section */}
          <section className="ceremony-block">
            <div className="ceremony-triangle-layout">
              <div className="center-img">
                <img src="img2.jpg" alt="Bride twirling" />
              </div>
              <div className="bottom-imgs">
                <img src="img5.jpeg" alt="Main wedding shot" />
                <img src="img11.jpg" alt="Couple pose" />
              </div>
            </div>
          </section>
        </div>
      </section>

      {/* Contact Us Section */}
      <section className="reception-block">
        <h1 className="section-title">Get in Touch with Us</h1>
        <div className="reception-flex-layout">
          <div className="reception-triangle-collage">
            <div className="reception-center-img">
              <img src="img6.jpg" alt="Middle Image" />
            </div>
            <div className="reception-bottom-imgs">
              <img src="img8.jpg" alt="Left Image" />
              <img src="img7.jpg" alt="Right Image" />
            </div>
          </div>
          <div className="reception-text-block">
            <h5 className="subtitle">
              We're here to support you every step of the way
            </h5>
            <p className="small-desc">
              Have questions or need assistance? Our team is always ready to
              help you with any inquiries or concerns. Whether you need support
              with your profile, have suggestions, or simply want to reach out,
              we are here for you. Feel free to contact us, and we'll respond as
              soon as possible. Your journey towards finding the perfect match
              starts here!
            </p>
            <br />
            <br />
            <p>You can reach out to us at sangmeetmatrimony@gmail.com.</p>
            <p>Or drop a message at 9827654321.</p>
          </div>
        </div>
      </section>

      {/* Footer Section */}
      <footer className="footer">
        <p>Sangmeet. Your Forever Starts Here</p>
        <p>Email: sangmeetmatrimony@gmail.com</p>
        <p>Phone no. 9827654321</p>
        <p>© 2025 Sangmeet. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default MainPage;
