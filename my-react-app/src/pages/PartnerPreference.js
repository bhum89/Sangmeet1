

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./PartnerPreference.css";

function PartnerPreference() {
  const navigate = useNavigate();
  const [userEmail, setUserEmail] = useState(localStorage.getItem("userEmail") || "");
  const [answers, setAnswers] = useState(Array(15).fill(""));
  const [partnerDescription, setPartnerDescription] = useState("");
  const [step, setStep] = useState(0);
  const [ttsOn, setTtsOn] = useState(false);
  const [voiceOn, setVoiceOn] = useState(false);
  const [recognition, setRecognition] = useState(null);

  const questionsWithOptions = [
    { question: "What age range would you prefer for your partner?", options: ["18-25", "26-35", "36-50", "50+"] },
    { question: "What education level would you prefer in a partner?", options: ["High School", "Bachelor's Degree", "Master's Degree", "No Preference"] },
    { question: "How important is your partner's career to you?", options: ["Very important", "Somewhat important", "Not important", "No preference"] },
    { question: "Would you prefer a partner with the same type of disability?", options: ["Yes", "No", "Open to any disability", "No preference"] },
    { question: "Would you consider a partner who requires significant care and assistance?", options: ["Yes", "No", "Depends on the situation", "No preference"] },
    { question: "Would you prefer a partner who uses assistive devices?", options: ["Yes", "No", "Doesn't matter", "No preference"] },
    { question: "Do you prefer an outgoing or reserved partner?", options: ["Outgoing", "Reserved", "Balanced", "No preference"] },
    { question: "How important is emotional connection in a relationship?", options: ["Very important", "Somewhat important", "Not important", "No preference"] },
    { question: "Would you prefer a partner who shares similar hobbies?", options: ["Yes", "No", "Doesn't matter", "No preference"] },
    { question: "Would you prefer a partner who is financially independent?", options: ["Yes", "No", "Doesn't matter", "No preference"] },
    { question: "Would you prefer a partner with a strong family support system?", options: ["Yes", "No", "Doesn't matter", "No preference"] },
    { question: "How willing should your partner be to provide care and support?", options: ["Fully supportive", "Partially supportive", "Independent partner", "No preference"] },
    { question: "Would you prefer to communicate through video or audio profiles instead of text?", options: ["Yes", "No", "Doesn't matter", "No preference"] },
    { question: "How comfortable are you with AI-based matchmaking recommendations?", options: ["Very Comfortable", "Somewhat comfortable", "Uncomfortable", "No preference"] },
    { question: "Would you join a support group to discuss matchmaking challenges with other users?", options: ["Yes", "No", "Maybe", "No preference"] },
  ];

  useEffect(() => {
    const storedEmail = localStorage.getItem("userEmail");
    if (storedEmail) {
      setUserEmail(storedEmail);
    } else {
      alert("No user email found. Please log in again.");
      navigate("/login");
    }
  }, [navigate]);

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
      setPartnerDescription(transcript);
      if (ttsOn) speakText("Partner description recorded.");
    }

    if (cmd.includes("submit") || cmd.includes("dashboard")) {
      handleSubmit();
    }
  };

  const handleChange = (index, value) => {
    setAnswers((prevAnswers) => {
      const newAnswers = [...prevAnswers];
      newAnswers[index] = value;
      return newAnswers;
    });
  };

  const handleSubmit = async () => {
    if (answers.some(answer => answer === "")) {
      alert("Please answer all the questions before proceeding.");
      return;
    }

    if (!partnerDescription.trim()) {
      alert("Please provide a partner description.");
      return;
    }

    try {
      const response = await axios.post("http://localhost:7400/auth/partnerPreference", {
        Email: userEmail,
        PartnerpreferenceAnswers: questionsWithOptions.map((q, index) => ({
          question: q.question,
          answer: answers[index],
        })),
        partnerDescription,
      });

      if (response.status >= 200 && response.status < 300) {
        alert("Profile data saved successfully!");
        navigate("/dashboard");
      } else {
        alert("Failed to save profile data. Please try again.");
      }
    } catch (error) {
      console.error("Error saving profile:", error);
      alert("An error occurred while saving your profile. Please try again.");
    }
  };

  useEffect(() => {
    if (ttsOn) {
      if (step < questionsWithOptions.length) {
        const question = questionsWithOptions[step].question;
        const options = questionsWithOptions[step].options.join(", ");
        speakText(`${question}. Options are: ${options}`);
      } else {
        speakText("Please describe your ideal partner.");
      }
    }
  }, [step, ttsOn]);

  return (
    <div className="partner-preference-container">
      <header className="pheader">
        <h1 className="website-name">Sangmeet</h1>
        <div className="buttons">
          <button className="toggle-button" onClick={() => setTtsOn(!ttsOn)}>
            {ttsOn ? "Disable Text to Speech" : "Enable Text to Speech"}
          </button>
          <button className="toggle-button" onClick={() => {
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

      <div className="intro-text">
        <h1>Partner Preferences</h1>
        <p>Please answer the following questions to help us understand your preferences.</p>
      </div>

      <div className="questionnaire">
        {questionsWithOptions.map((item, index) => (
          <div key={index} className="question-box">
            <p className="question-text">{item.question}</p>
            <div className="options">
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
          <label>Partner Description:</label>
          <textarea
            value={partnerDescription}
            onChange={(e) => setPartnerDescription(e.target.value)}
            placeholder="Describe your ideal partner..."
          />
        </div>
      </div>

      <button onClick={handleSubmit} className="submit-button" disabled={answers.includes("")}>
        Submit and Go to Dashboard
      </button>
    </div>
  );
}

export default PartnerPreference;
