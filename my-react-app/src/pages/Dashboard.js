
import React, { useEffect, useState } from "react";
import "./dashboard.css";

const Dashboard = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const userEmail = localStorage.getItem("userEmail");
  const token = localStorage.getItem("token");


  useEffect(() => {


    const fetchAndMatch = async () => {
      try {
        if (!userEmail) {
          console.error("User email not found in localStorage.");
          setLoading(false);
          return;
        }
    
        //  Fetch profile + partner preferences from backend
        const resProfile = await fetch(`http://localhost:7400/api/profiles/${userEmail}`,{
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });
        const profileData = await resProfile.json();
        console.log("Fetched profile & preferences:", profileData);
    
        //  Extract structured answers
        const structuredProfileAnswers = profileData?.myProfileAnswers?.map(item => item.answer) || [];
        const structuredPartnerAnswers = profileData?.partnerPreferenceAnswers?.map(item => item.answer) || [];
        const structured = [...structuredProfileAnswers, ...structuredPartnerAnswers];
    
        //  Prepare request body
        const matchRequestBody = {
          email: userEmail,
          structured,
          selfDescription: profileData.selfDescription || "",
          partnerDescription: profileData.partnerDescription || ""
        };
    
        console.log("Sending to AI model:", matchRequestBody);
    
        //  Call matchmaking API
        const resMatches = await fetch("http://localhost:7400/api/get-matches", {
          method: "POST",
          headers: { 
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
           } ,
          body: JSON.stringify(matchRequestBody)
        });
    
        const data = await resMatches.json();
        console.log("Received matches:", data);
    
        if (data.matches) {
          setMatches(data.matches);
        } else {
          console.warn("No matches field in response:", data);
          setMatches([]);
        }
    
      } catch (error) {
        console.error("Error during matchmaking:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAndMatch();
  }, [userEmail]);

  return (
    <div className="app">
      <nav className="dnavbar">
      <nav className="dnavbar">
        <div className="navbar-left">
          <span className="logo">Sangmeet</span>
          <div className="search-container">
            <input type="text" placeholder="Search..." aria-label="Search" className="search-input" />
            <i className="fas fa-search search-icon"></i>
          </div>
        </div>
        <div className="navbar-right">

          <a href="#" className="nav-link">Home</a>
          <a href="#" className="nav-link">Help</a>
          <a href="#" className="nav-link">Sign out</a>

          {/* <a href="/" className="nav-link">
            Home
          </a>
          <a href="#" className="nav-link">
            Help
          </a>
          <a href="/sign" className="nav-link">
            Sign out
          </a> */}
        </div>
      </nav>
      </nav>

      <div className="secondary-nav">

        <a href="#" className="secondary-link">Dashboard</a>
        <a href="#" className="secondary-link">My Profile <i className="fas fa-user"></i></a>
        <a href="#" className="secondary-link">My Interest <i className="fas fa-heart"></i></a>
        <a href="#" className="secondary-link">Shortlist</a>
        <a href="#" className="secondary-link">Messages</a>
      </div>

      <div className="matches-section">
        {loading ? (
          <p>Loading matches...</p>
        ) : (
          <div>
            <h2>Your Top Matches</h2>
            {matches.length === 0 ? (
              <p>No matches found.</p>
            ) : (
              <ul>
                {/* {matches.map((match, index) => (
                  <li key={index}>
                    <strong>{match.name}</strong> - {match.email}
                    <br />
                    Compatibility Score: {match.score}%
                  </li>
                ))} */}

                 {matches.map((match, index) => (
                   <div key={index} style={{ 
                    margin: '10px 0', 
                       padding: '10px', 
                      border: '1px solid #ccc', 
                     borderRadius: '10px', 
                    backgroundColor: '#f9f9f9' 
                }}>
             <h3 style={{ margin: 0 }}>{match.FullName || 'Name not available'}</h3>
             <p style={{ margin: '4px 0' }}><strong>City:</strong> {match.City || '-'}</p>
              <p style={{ margin: '4px 0' }}><strong>State:</strong> {match.State || '-'}</p>
              <p style={{ margin: '4px 0' }}><strong>Religion:</strong> {match.Religion || '-'}</p>
              <p style={{ margin: '4px 0' }}><strong>Marital Status:</strong> {match.MaritalStatus || '-'}</p>
              <p style={{ margin: '4px 0' }}><strong>Height:</strong> {match.Height || '-'}</p>
    
             <p style={{ margin: '4px 0', color: 'green' }}>
              <strong>Compatibility Score:</strong> {(match.score * 100).toFixed(2)}%
             </p>
            </div>
            ))}

              </ul>
            )}
          </div>
        )}
        {/* <a href="#" className="secondary-link">
          My Profile <i className="fas fa-user"></i>
        </a>
        <a href="#" className="secondary-link">
          My Interest <i className="fas fa-heart"></i>
        </a>

        <a href="#" className="secondary-link">
          Messages
        </a> */}

      </div>
    </div>
  );
};

export default Dashboard;
