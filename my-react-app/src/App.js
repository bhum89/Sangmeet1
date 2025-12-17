// // import { Route,Routes } from 'react-router-dom';
// // import './App.css';

// // function App() {
// //   return (
// //     <div className="App">
// //       <Routes>
// //         <R
// //       </Routes>
// //       <h1>Auth app</h1>
// //     </div>
// //   );
// // }

// // export default App;
// import React from "react";
// import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
// import MainPage from "./pages/MainPage";
// import RegisterPage from "./pages/RegisterPage";
// import Sign from "./pages/Sign"; 
// import Dashboard from "./pages/Dashboard";

// function App() {
//   return (
//     <Router>
//       <Routes>
//         <Route path="/" element={<MainPage />} />
//         <Route path="/register" element={<RegisterPage />} />
//         <Route path="/sign" element={<Sign />} />
//         <Route path="/dashboard" element={<Dashboard />} />
//       </Routes>
//     </Router>
//   );
// }

// export default App;
import React from "react";
import { Routes, Route } from "react-router-dom";
import MainPage from "./pages/MainPage";
import RegisterPage from "./pages/RegisterPage";
import  Vigilance  from "./pages/Vigilance";
import Sign from "./pages/Sign"; 
import MyProfile from "./pages/MyProfile";
import PartnerPreference from "./pages/PartnerPreference";
import Dashboard from "./pages/Dashboard";
import ForgotPassword from "./pages/ForgotPassword";
//  import { VoiceProvider } from "./context/VoiceContext";
//  import VoiceToggleButton from "./components/VoiceToggleButton";



function App() {
  return (
    // <VoiceProvider>
    //   <VoiceToggleButton/>
    <Routes>
      
      <Route path="/" element={<MainPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/vigilance" element={<Vigilance />} />
      <Route path="/sign" element={<Sign />} />
      <Route path="/MyProfile" element={<MyProfile />} />
      <Route path="/PartnerPreference" element={<PartnerPreference />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/fp" element={<ForgotPassword />} />
      <Route path="/ForgotPassword" element ={<ForgotPassword/>}/>
    </Routes>
    // </VoiceProvider>
  );
}

export default App;
