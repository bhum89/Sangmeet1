
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./MyProfile.css";

function MyProfile() {
  const navigate = useNavigate();
  const [userEmail, setUserEmail] = useState(localStorage.getItem("userEmail") || "");
  const [answers, setAnswers] = useState(Array(15).fill(""));
  const [selfDescription, setSelfDescription] = useState("");
  const [step, setStep] = useState(0);
  const [ttsOn, setTtsOn] = useState(false);
  const [voiceOn, setVoiceOn] = useState(false);
  const [recognition, setRecognition] = useState(null);

  useEffect(() => {
    const storedEmail = localStorage.getItem("userEmail");
    if (storedEmail) {
      setUserEmail(storedEmail);
    } else {
      alert("No user email found. Please log in again.");
      navigate("/login");
    }
  }, [navigate]);

  const questionsWithOptions = [
    { question: "What information is important for you when setting up a profile?", options: ["Name and Age", "Location", "Education and Profession", "All of the above"] },
    { question: "How would you describe your family type?", options: ["Joint Family", "Nuclear Family", "Extended Family", "Other"] },
    { question: "What is your highest level of education?", options: ["High School", "Bachelor's Degree", "Master's Degree", "Doctorate"] },
    { question: "What type of employment are you engaged in?", options: ["Self Employed", "Private Sector", "Government Job", "Unemployed"] },
    { question: "What are your dietary habits?", options: ["Vegetarian", "Non-Vegetarian", "Vegan", "Jain"] },
    { question: "How often do you exercise?", options: ["Daily", "Weekly", "Rarely", "Never"] },
    { question: "Do you smoke or drink?", options: ["Yes", "No", "Occasionally", "Prefer not to say"] },
    { question: "What type of disability do you have?", options: ["Vision Impairment", "Hearing Loss", "Physical Disability", "Other"] },
    { question: "What level of mobility do you have?", options: ["Fully independent", "Needs some assistance", "Completely dependent", "No preference"] },
    { question: "Do you use any assistive devices?", options: ["Wheelchair", "Hearing Aids", "Prosthetics", "Other"] },
    { question: "Do you seek a partner who understands your disability?", options: ["Yes, with the same disability", "Open to any disability", "No preference", "Wants an able-bodied partner"] },
    { question: "How important is emotional support to you?", options: ["Very important", "Somewhat important", "Not important", "No preference"] },
    { question: "Do you prefer a partner who is highly independent?", options: ["Yes", "No", "Doesn't matter", "No preference"] },
    { question: "Do you need any special accessibility features?", options: ["Wheelchair-accessible house", "Sign language communication", "Braille support", "All of the above"] },
    { question: "How much financial independence do you have?", options: ["Fully independent", "Partially dependent on family", "Government support", "No source of income"] },
  ];

  const speakText = (text) => {
    if ('speechSynthesis' in window) {
      const synth = window.speechSynthesis;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 1;
      utterance.pitch = 1;
      synth.speak(utterance);
    } else {
      console.error('Text-to-Speech not supported.');
    }
  };

  const startVoiceCommand = (onResult) => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.error("Speech-to-Text not supported.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.lang = "en-US";
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      const lastResult = event.results[event.results.length - 1][0].transcript;
      console.log("Voice Input:", lastResult);
      onResult(lastResult);
    };

    recognition.onerror = (error) => {
      console.error("Speech Recognition Error:", error);
    };

    recognition.start();
    return recognition;
  };

  const handleChange = (index, value) => {
    setAnswers(prev => {
      const updated = [...prev];
      updated[index] = value;
      return updated;
    });
  };

  const handleVoiceInput = (transcript) => {
    const cmd = transcript.toLowerCase();

    if (cmd.includes("next")) {
      setStep(prev => Math.min(prev + 1, questionsWithOptions.length));
    } else if (cmd.includes("previous") || cmd.includes("back")) {
      setStep(prev => Math.max(prev - 1, 0));
    } else if (step < questionsWithOptions.length) {
      const options = questionsWithOptions[step].options;
      const matchedOption = options.find(opt => cmd.includes(opt.toLowerCase()));
      if (matchedOption) {
        handleChange(step, matchedOption);
        setTimeout(() => {
          setStep(prev => Math.min(prev + 1, questionsWithOptions.length));
        }, 500);
      }
    } else if (step === questionsWithOptions.length) {
      setSelfDescription(transcript);
      if (ttsOn) speakText("Self-description recorded.");
    }
  };

  const handleSubmit = async () => {
    if (answers.some(ans => ans === "")) {
      alert("Please answer all questions!");
      return;
    }

    if (!selfDescription.trim()) {
      alert("Please fill in self-description.");
      return;
    }

    try {
      const response = await axios.post("http://localhost:7400/auth/myProfile", {
        Email: userEmail,
        myProfileAnswers: questionsWithOptions.map((q, i) => ({
          question: q.question,
          answer: answers[i],
        })),
        selfDescription,
      });

      if (response.status >= 200 && response.status < 300) {
        alert("Profile saved successfully!");
        navigate("/PartnerPreference");
      } else {
        alert("Failed to save profile. Try again.");
      }
    } catch (error) {
      console.error(error);
      alert("Network Error. Try again later.");
    }
  };

  useEffect(() => {
    if (ttsOn) {
      if (step < questionsWithOptions.length) {
        const question = questionsWithOptions[step].question;
        const options = questionsWithOptions[step].options.join(", ");
        speakText(`${question}. Options are: ${options}`);
      } else {
        speakText("Please describe yourself.");
      }
    }
  }, [step, ttsOn]);

  return (
    <div className="my-profile-container">
      <header className="mheader">
        <h1 className="mwebsite-name">Sangmeet</h1>
        <div className="toggle-buttons">
          <button className="toggle-btn" onClick={() => setTtsOn(!ttsOn)}>
            {ttsOn ? "Disable TTS" : "Enable TTS"}
          </button>
          <button className="toggle-btn" onClick={() => {
            if (!voiceOn) {
              const rec = startVoiceCommand(handleVoiceInput);
              setRecognition(rec);
            } else {
              recognition?.stop();
              setRecognition(null);
            }
            setVoiceOn(!voiceOn);
          }}>
            {voiceOn ? "Disable Voice Command" : "Enable Voice Command"}
          </button>
        </div>
      </header>

      <div className="mpintro-text">
        <h1>MyProfile</h1>
        <p>Please answer the following questions to help us understand your preferences.</p>
      </div>

      <div className="mpquestionnaire">
        {questionsWithOptions.map((item, index) => (
          <div key={index} className="mpquestion-box">
            <p className="mpquestion-text">{item.question}</p>
            <div className="mpoptions">
              {item.options.map((option, optIndex) => (
                <label key={optIndex}>
                  <input
                    type="radio"
                    name={`question-${index}`}
                    value={option}
                    checked={answers[index] === option}
                    onChange={() => handleChange(index, option)}
                  />
                  {option}
                </label>
              ))}
            </div>
          </div>
        ))}

        <div className="text-input-container">
          <label>Self Description:</label>
          <textarea
            value={selfDescription}
            onChange={(e) => setSelfDescription(e.target.value)}
            placeholder="Describe yourself..."
          />
        </div>
      </div>

      <button
        onClick={handleSubmit}
        className="msubmit-button"
        disabled={answers.includes("") || selfDescription.trim() === ""}
      >
        Go to Partner Preferences
      </button>
    </div>
  );
}

export default MyProfile;
