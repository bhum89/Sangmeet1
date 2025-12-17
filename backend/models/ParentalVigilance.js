const mongoose = require('mongoose');
const Schema = mongoose.Schema;



const ParentalVigilanceSchema = new Schema({
  UserId: { type: Schema.Types.ObjectId, ref: 'users', required: true },
  ParentEmail: { type: String, required: true, unique: true },
  ParentPassword: { type: String, required: true },
}, { timestamps: true });


module.exports = mongoose.model("ParentalVigilance", ParentalVigilanceSchema);