
// models/db.js
const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect(process.env.MONGO_CONN, {
  // useNewUrlParser: true,
  // useUnifiedTopology: true,
}).then(() => {
  console.log('Connected to MongoDB');
}).catch((err) => {
  console.error('MongoDB connection error:', err);
});
