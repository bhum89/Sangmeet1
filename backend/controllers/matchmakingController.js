// controllers/matchmakingController.js
const axios = require("axios");

async function getTopMatches(structured, selfDescription, partnerDescriptions, structuredPool) {
  try {
    const response = await axios.post("http://127.0.0.1:5000/match", {
      structured,
      selfDescription,
      partnerDescriptions,
      structuredPool,
    });
    return response.data;
  } catch (error) {
    console.error("Matchmaking Error:", error.message);
    return [];
  }
}

module.exports = { getTopMatches };
