


const express = require("express");
const router = express.Router();
const axios = require("axios");
const { UserModel, MyProfile, PartnerPreference } = require("../models/user");

//  Route 1: Fetch profile + partner preference for frontend
router.get("/profiles/:email", async (req, res) => {
  try {
    const email = req.params.email;

    const profile = await MyProfile.findOne({ Email: email });
    const partnerPref = await PartnerPreference.findOne({ Email: email });

    if (!profile || !partnerPref) {
      return res.status(404).json({ error: "Profile or Partner Preferences not found" });
    }

    res.json({
      myProfileAnswers: profile.myProfileAnswers,
      selfDescription: profile.selfDescription,
      partnerPreferenceAnswers: partnerPref.PartnerpreferenceAnswers,
      partnerDescription: partnerPref.partnerDescription,
    });
  } catch (err) {
    console.error("Error fetching profile & preferences:", err);
    res.status(500).json({ error: "Server error" });
  }
});

//  Route 2: Send structured data + descriptions to Flask AI service
router.post("/get-matches", async (req, res) => {
  console.log(" Incoming matchmaking request:", req.body);
  const { email } = req.body;

  try {
    const user = await UserModel.findOne({ Email: email });
    const profile = await MyProfile.findOne({ Email: email });
    const partnerPref = await PartnerPreference.findOne({ Email: email });

    if (!user || !profile || !partnerPref) {
      return res.status(404).json({ message: "User profile or partner preference not found" });
    }

    // Extract 13 structured fields from user
    const userFields = [
      user.CreateProfileFor,
      user.Gender,
      user.Height,
      user.Religion,
      user.Caste,
      user.MaritalStatus,
      user.MotherTongue,
      user.Country,
      user.State,
      user.City,
      user.Pincode,
      user.EnableParentalVigilance,
      user.ParentEmail,
    ];

    //  Extract 15 structured answers from myProfileAnswers
    const profileAnswers = profile.myProfileAnswers.map((qa) => qa.answer);

    //  Extract 15 partner preference answers
    const partnerAnswers = partnerPref.PartnerpreferenceAnswers.map((qa) => qa.answer);

    //  Final structured input (45 fields)
    const structured = [...userFields, ...profileAnswers, ...partnerAnswers];

    const selfDescription = profile.selfDescription;
    const partnerDescription = partnerPref.partnerDescription;

    const FLASK_API_URL = "http://127.0.0.1:5000/match".trim();

    //  Call Flask API
    const response = await axios.post(FLASK_API_URL, {
      structured,
      selfDescription,
      partnerDescription,
      email,
    });

    const matches = response.data.matches;
    res.json({ matches });
  } catch (error) {
    console.error(" Error in matchmaking:", error.message);
    res.status(500).json({ message: "Error fetching matches from AI service." });
  }
});

module.exports = router;
