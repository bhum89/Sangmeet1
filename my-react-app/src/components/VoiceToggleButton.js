// src/components/VoiceToggleButton.js
import React, { useContext } from "react";
import { VoiceContext } from "../context/VoiceContext";
import "./VoiceToggleButton.css"; // optional styles

function VoiceToggleButton() {
  const { isVoiceOn, toggleVoice } = useContext(VoiceContext);

  return (
    <button className="voice-toggle-btn" onClick={toggleVoice}>
      {isVoiceOn ? "🔊 Voice ON" : "🔇 Voice OFF"}
    </button>
  );
}

export default VoiceToggleButton;
