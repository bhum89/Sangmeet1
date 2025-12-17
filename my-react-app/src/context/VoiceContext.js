// // src/context/VoiceContext.js
// import React, { createContext, useState } from "react";

// export const VoiceContext = createContext();

// export const VoiceProvider = ({ children }) => {
//   const [isVoiceOn, setIsVoiceOn] = useState(false);

//   const toggleVoice = () => setIsVoiceOn((prev) => !prev);

//   return (
//     <VoiceContext.Provider value={{ isVoiceOn, toggleVoice }}>
//       {children}
//     </VoiceContext.Provider>
//   );
// };
// VoiceUtils.js

export const speakText = (text) => {
  if ("speechSynthesis" in window) {
    const synth = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US"; // Set language
    utterance.rate = 1; // Normal speed
    utterance.pitch = 1; // Normal pitch
    synth.speak(utterance);
  } else {
    console.error("Text-to-Speech is not supported in this browser.");
  }
};

export const listenForCommand = (callback) => {
  if ("SpeechRecognition" in window || "webkitSpeechRecognition" in window) {
    const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
    recognition.lang = 'en-US';
    recognition.start();

    recognition.onresult = (event) => {
      const command = event.results[0][0].transcript;
      callback(command);
    };

    recognition.onerror = (event) => {
      console.error("Speech Recognition Error:", event.error);
    };
  } else {
    console.error("Voice commands are not supported in this browser.");
  }
};
