const { register, login ,saveMyProfile,savePartnerPreference} = require('../controllers/AuthController');
const { signupValidation, loginValidation, myprofilevalidation ,partnerpreferencevalidation} = require('../Middlewares/Authvalidation');
// const verifyToken = require('../Middlewares/verifyToken');
const router=require('express').Router();

router.post('/login',loginValidation,login);


router.post('/register',signupValidation,register);

//router.post('/parent-login');
router.post("/myProfile",saveMyProfile,myprofilevalidation);

router.post("/partnerPreference",savePartnerPreference,partnerpreferencevalidation);

module.exports=router;
//insert nRgseeFySukEckXE