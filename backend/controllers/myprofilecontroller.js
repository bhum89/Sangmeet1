// const MyProfile = require("../models/MyProfile");

// // Save MyProfile data
// const saveMyProfile = async (req, res) => {
//     try {
//         const { Email, myProfileAnswers } = req.body;

//         if (!Email || !myProfileAnswers) {
//             return res.status(400).json({ message: "Missing required fields" });
//         }

//         let userProfile = await MyProfile.findOne({ Email });

//         if (userProfile) {
//             // Update existing profile
//             userProfile.myProfileAnswers = myProfileAnswers;
//             await userProfile.save();
//             return res.status(200).json({ message: "Profile updated successfully" });
//         } else {
//             // Create new profile
//             userProfile = new MyProfile({
//                 Email,
//                 myProfileAnswers,
//             });

//             await userProfile.save();
//             return res.status(201).json({ message: "Profile saved successfully" });
//         }
//     } catch (error) {
//         console.error("Error saving profile:", error);
//         res.status(500).json({ message: "Internal server error" });
//     }
// };

// module.exports = { saveMyProfile };
