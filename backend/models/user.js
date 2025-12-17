
//second code
const {boolean,bool}=require('joi');
const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const UserSchema = new Schema({
  FullName: { type: String, required: true },
  UserName: { type: String, required: true },
  Email: { type: String, required: true, unique: true },
  Password: { type: String, required: true },
  ConfirmPassword:{type:String, required:true},
  CreateProfileFor: { type: String, required: true },
  Gender: { type: String, required: true },
  Height: { type: String, required: true },
  DateOFBirth: { type: String, required: true },
  Religion: { type: String, required: true },
  Caste: { type: String, required: true },
  MaritalStatus: { type: String, required: true },
  MotherTongue: { type: String, required: true },
  Country: { type: String, required: true },
  State: { type: String, required: true },
  City: { type: String, required: true },
  Pincode: { type: String, required: true },
  MobileNumber: { type: String, required: true },
  UploadDocument: { type: String, required: true },
  EnableParentalVigilance: { type: Boolean, required: false, default: false },
  ParentEmail: {
    type: String,
    validate: {
      validator: function (v) {
        return this.EnableParentalVigilance ? !!v : true;
      },
      message: "ParentEmail is required when EnableParentalVigilance is enabled.",
    },
  },
  ParentMobile: {
    type: String,
    validate: {
      validator: function (v) {
        return this.EnableParentalVigilance ? !!v : true;
      },
      message: "ParentMobile is required when EnableParentalVigilance is enabled.",
    },
  },
  FirstLogin: { type: Boolean, default: true }, // To track first login
});

const ParentalVigilanceSchema = new Schema({
  UserId: { type: Schema.Types.ObjectId, ref: 'users', required: true },
  ParentEmail: { type: String, required: true, unique: true },
  ParentPassword: { type: String, required: true },
}, { timestamps: true });

const MyProfileSchema = new Schema({
  Email: { type: String, required: true, unique: true},
  myProfileAnswers: [{ question: String, answer: String }],
  selfDescription: { type: String, required: true },
}, { timestamps: true });

const PartnerPreferenceSchema = new Schema({
  Email: { type: String, required: true, unique: true},
  PartnerpreferenceAnswers: [{ question: String, answer: String }],
  partnerDescription: { type: String, required: true },
}, { timestamps: true });



const UserModel = mongoose.model("users", UserSchema);
const MyProfile = mongoose.model("profiles", MyProfileSchema);
const PartnerPreference = mongoose.model("partnerpreferences", PartnerPreferenceSchema);

const ParentalVigilanceModel = mongoose.model("parentalvigilances", ParentalVigilanceSchema);
//const MyProfile = mongoose.model("profiles", MyProfileSchema);


module.exports = { UserModel, MyProfile,PartnerPreference,ParentalVigilanceModel};
