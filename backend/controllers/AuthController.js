//second code
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const  {UserModel} = require('../models/user');  
 const {ParentalVigilanceModel} = require('../models/user');  // Separate file
 const {MyProfile} = require('../models/user');
 const {PartnerPreference}=require('../models/user');
 const sendParentalEmail = require('../models/sendParentalEmail');
// const MyProfileModel = require('../models/user');


// User Registration
const register = async (req, res) => {
  try {
    const {
      FullName,
      UserName,
      Email,
      Password,
      ConfirmPassword,
      CreateProfileFor,
      Gender,
      Height,
      DateOFBirth,
      Religion,
      Caste,
      MaritalStatus,
      MotherTongue,
      Country,
      State,
      City,
      Pincode,
      MobileNumber,
      UploadDocument,
      EnableParentalVigilance,
      ParentEmail,
      ParentMobile,
    } = req.body;

    if (!Email || Email.trim() === '') {
      return res.status(400).json({ message: 'Email is required.', success: false });
    }

    const existingUser = await UserModel.findOne({ Email });
    if (existingUser) {
      return res.status(409).json({ message: 'User already exists. Please login.', success: false });
    }

    if (Password !== ConfirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match.', success: false });
    }

    const hashedPassword = await bcrypt.hash(Password, 10);
    // if (!EnableParentalVigilance) {
    //   ParentEmail = undefined;
    //   ParentMobile = undefined;
    // }

    const parentEmail = EnableParentalVigilance ? ParentEmail : undefined;
    const parentMobile = EnableParentalVigilance ? ParentMobile : undefined;


    const newUser = new UserModel({
      FullName,
      UserName,
      Email,
      Password: hashedPassword,
      ConfirmPassword,
      CreateProfileFor,
      Gender,
      Height,
      DateOFBirth,
      Religion,
      Caste,
      MaritalStatus,
      MotherTongue,
      Country,
      State,
      City,
      Pincode,
      MobileNumber,
      UploadDocument,
      EnableParentalVigilance,
      ParentEmail:parentEmail,
      ParentMobile:parentMobile,
      FirstLogin: true,
    });

    await newUser.save();


    if (newUser.EnableParentalVigilance && newUser.ParentEmail) {
      sendParentalEmail(newUser.ParentEmail,newUser.FullName);
    }

    if (EnableParentalVigilance) {
      return res.status(201).json({
        message: 'Redirect to Vigilance Page',
        success: true,
        redirectTo: '/login',
        userId: newUser._id,
      });
    }

    res.status(201).json({
      message: 'Redirect to Login Page',
      success: true,
      redirectTo: '/login',
    });
  } catch (err) {
    console.error('Error in registration:', err);
    res.status(500).json({ message: 'Internal server error.', success: false });
  }
};

// Parental Vigilance
const addParentalVigilance = async (req, res) => {
  try {
    const { UserId, ParentEmail, ParentPassword } = req.body;

    if (!UserId || !ParentEmail || !ParentPassword) {
      return res.status(400).json({ message: 'All fields are required.', success: false });
    }

    const hashedPassword = await bcrypt.hash(ParentPassword, 10);

    const parentalVigilance = new ParentalVigilanceModel({
      UserId,
      ParentEmail,
      ParentPassword: hashedPassword,
    });

    await parentalVigilance.save();

    res.status(201).json({
      message: 'Redirect to Login Page',
      success: true,
      redirectTo: '/login',
    });
  } catch (err) {
    console.error('Error in parental vigilance:', err);
    res.status(500).json({ message: 'Internal server error.', success: false });
  }
};



const login = async (req, res) => {
  try {
    const { Email, Password } = req.body;

    const user = await UserModel.findOne({ Email });

    if (!user) {
      return res.status(403).json({ message: 'Incorrect email or password.', success: false });
    }

    const isPasswordValid = await bcrypt.compare(Password, user.Password);
    if (!isPasswordValid) {
      return res.status(403).json({ message: 'Incorrect email or password.', success: false });
    }

    // const jwtSecret = process.env.JWT_SECRET;
    // if (!jwtSecret) {
    //   throw new Error('JWT_SECRET is not defined');
    // }
    
    // const token = jwt.sign(
    //   { id: user._id, Email: user.Email }, // payload
    //   // process.env.JWT_SECRET || 'your_jwt_secret_key', 
    //   // // secret
    //   jwtSecret,
    //   { expiresIn: '1h' } // expiration
    // );

    // Ensure FirstLogin update before redirect
    if (user.FirstLogin) {
      await UserModel.findByIdAndUpdate(user._id, { FirstLogin: false });
      console.log(`User ${user.Email} first-time login detected, redirecting to profile setup.`);
      return res.status(200).json({
        message: 'Redirect to MyProfile and PartnerPreference Page',
        success: true,
        redirectTo: '/MyProfile',
        // token,
      });
    }

    console.log(`User ${user.Email} returning login detected, redirecting to dashboard.`);
    res.status(200).json({
      message: 'Redirect to Dashboard',
      success: true,
      redirectTo: '/dashboard',
      // token,
    });
  } catch (err) {
    console.error('Error in login:', err);
    res.status(500).json({ message: 'Internal server error.', success: false });
  }
};



const saveMyProfile = async (req, res) => {
  console.log("Received MyProfile data:", req.body);
  try {
    const { Email, myProfileAnswers,selfDescription } = req.body;
   
    console.log("Received Email:", Email); // Debugging
    console.log("Received Profilee Answers:", myProfileAnswers);
    

    if (!Email || !myProfileAnswers || myProfileAnswers.length === 0||!selfDescription) {
      return res.status(400).json({ message: 'Invalid request data.', success: false });
    }

    const user = await UserModel.findOne({ Email});

    if (!user) {
       return res.status(404).json({ message: 'User not found.', success: false });
     }

    let profile = await MyProfile.findOne({ Email });

    if (!profile) {
      profile = new MyProfile({ Email, myProfileAnswers ,selfDescription});
      
    } else {
      
      profile.myProfileAnswers = myProfileAnswers;
      profile.selfDescription=selfDescription;
    }

    await profile.save();
    console.log("Profile data saved successfully!");
    res.status(200).json({ message: 'Profile saved successfully!', success: true });
  } catch (err) {
    console.error('Error saving profile:', err);
    res.status(500).json({ message: 'Internal server error.', success: false });
  }
};

// Store PartnerPreference responses
const savePartnerPreference = async (req, res) => {
  try {
    const { Email, PartnerpreferenceAnswers ,partnerDescription } = req.body;
    
    console.log("Received Email:", Email); // Debugging
    console.log("Received Profile Answers:", PartnerpreferenceAnswers);
    

    if (!Email || !PartnerpreferenceAnswers || PartnerpreferenceAnswers.length === 0||!partnerDescription ) {
      return res.status(400).json({ message: 'Invalid request data.', success: false });
    }

    //let preferences = await PartnerPreference.findOne({ Email });
    const user = await UserModel.findOne({ Email});
    if (!user) {
      return res.status(404).json({ message: 'User not found.', success: false });
    }

    let preferences = await PartnerPreference.findOne({ Email });

    if (!preferences) {
      preferences = new PartnerPreference({ Email, PartnerpreferenceAnswers,partnerDescription  });
    } else {
      preferences.PartnerpreferenceAnswers = PartnerpreferenceAnswers;
      preferences.partnerDescription =partnerDescription ;
    }

    await preferences.save();

    res.status(200).json({ message: 'Partner preferences saved successfully!', success: true });
  } catch (err) {
    console.error('Error saving partner preferences:', err);
    res.status(500).json({ message: 'Internal server error.', success: false });
  }
};


module.exports = { register, addParentalVigilance, login ,saveMyProfile,savePartnerPreference };
