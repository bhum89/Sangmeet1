
const Joi = require('joi');
const  {UserModel}  = require('../models/user');

const signupValidation=(req,res,next)=>{
    const schema=Joi.object({
        FullName: Joi.string().min(3).max(50).required(),
  UserName: Joi.string().alphanum().min(3).max(30).required(),
  Email: Joi.string().email().required(),
  Password: Joi.string().min(6).max(30).required(),
  ConfirmPassword: Joi.string().valid(Joi.ref("Password")).required().messages({
    "any.only": "Passwords do not match",
  }),
  CreateProfileFor: Joi.string().required().messages({
    "any.required": '"CreateProfileFor" is required',
}),
  Gender: Joi.string().valid("Male", "Female", "Other").required(),
  Height: Joi.number().min(50).max(250).required(),
  DateOFBirth: Joi.date().less("now").required(),
  Religion: Joi.string().required(),
  Caste: Joi.string().optional(),
  MaritalStatus: Joi.string().valid("Single", "Married", "Divorced").required(),
  MotherTongue: Joi.string().required(),
  Country: Joi.string().required(),
  State: Joi.string().required(),
  City: Joi.string().required(),
  Pincode: Joi.string().pattern(/^\d{6}$/).required().messages({
    "string.pattern.base": "Pincode must be 6 digits",
  }),
  MobileNumber: Joi.string().pattern(/^\d{10}$/).required().messages({
    "string.pattern.base": "Mobile number must be 10 digits",
  }),
  UploadDocument: Joi.string().required(),
  EnableParentalVigilance: Joi.boolean().required(),

  ParentEmail: Joi.when('EnableParentalVigilance', {
    is: true,
    then: Joi.string().email().required(),
    otherwise: Joi.forbidden(),  // Forbidden when EnableParentalVigilance is false
  }),
  ParentMobile: Joi.when('EnableParentalVigilance', {
    is: true,
    then: Joi.string().length(10).pattern(/^[0-9]+$/).required(),
    otherwise: Joi.forbidden(),  // Forbidden when EnableParentalVigilance is false
  }),
});
     const{error} =schema.validate(req.body);
     if(error){
        return res.status(400)
        .json({message:"bad Request",error})
     }
     next();
}


const loginValidation=(req,res,next)=>{
    const schema=Joi.object({
        Email: Joi.string()
    .email({ tlds: { allow: false } }) // Ensure it's a valid email
    .required()
    .messages({
      "string.empty": "Email is required",
      "string.email": "Please enter a valid email address",
    }),
  Password: Joi.string()
    .min(6) // Password must have a minimum length of 6
    .required()
    .messages({
      "string.empty": "Password is required",
      "string.min": "Password must be at least 6 characters long",
    }),
    });
    const{error}=schema.validate(req.body);
    if(error){
        return res.status(400)
        .json({message: "Bad request",error})
    }
    next();
}

const loginRoute = async (req, res) => {
  const { Email, Password } = req.body;

  try {
    // Check if the user exists in the database
    const user = await User.findOne({ Email });
    if (!user) {
      return res.status(400).json({ message: "Incorrect email or password" });
    }

    // Compare password with hashed password stored in the database
    const isPasswordValid = await bcrypt.compare(Password, user.Password);
    if (!isPasswordValid) {
      return res.status(400).json({ message: "Incorrect email or password" });
    }
   
    
    res.status(200).json({ message: "Login successful", user });
    // You can issue a token here (e.g., JWT) for maintaining session
    
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

const myprofilevalidation=async (req, res) => {
  try {
    const { Email, myProfileAnswers ,selfDescription} = req.body;

    if (!Email || !myProfileAnswers||!selfDescription) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    // Assuming you have a User model
    const user = await UserModel.findOne({ Email });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.myProfileAnswers = myProfileAnswers;
    user.selfDescription=selfDescription;
    await user.save();

    res.status(200).json({ message: "Profile data saved successfully!" });
  } catch (error) {
    console.error("Error saving profile:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const partnerpreferencevalidation = async(req,res)=>{

  try {

    const {Email,PartnerpreferenceAnswers ,partnerDescription } = req.body;

    if(!Email || !PartnerpreferenceAnswers||!partnerDescription  ){
      return res.status(400).json({ message: "Missing required fields" });
    }

    const user = await UserModel.findOne({ Email });
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.PartnerpreferenceAnswers=PartnerpreferenceAnswers;
    user.partnerDescription =partnerDescription ;
   await user.save();
   res.status(200).json({ message: "Profile data saved successfully!" });
  }
  catch (error) {
    console.error("Error saving profile:", error);
    res.status(500).json({ message: "Server error" });
  }
};


module.exports={
    signupValidation,
    loginValidation,
    loginRoute,
    myprofilevalidation,
    partnerpreferencevalidation
}