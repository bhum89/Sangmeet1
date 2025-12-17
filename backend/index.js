// // // const express = require('express');
// // // const app=express();
// // // const bodyparser= require('body-parser');
// // // const cors=require('cors');
// // // const AuthRouter=require('./Routers/AuthRouter');

// // // require('dotenv').config();
// // // require('./models/db.js');

// // // const PORT= process.env.PORT||8080;

// // // app.get('/ping',(req,res)=>{
// // //     res.send('Hello');
// // // });

// // // app.use(bodyparser.json());
// // // app.use(cors());
// // // app.use('/auth', AuthRouter);
// // // app.use('/products',AuthRouter);

// // // app.listen(PORT,()=>{
// // //     console.log(`Server is running on ${PORT}`);
// // // })

// // const express = require('express');
// // const bodyParser = require('body-parser');
// // const cors = require('cors');
// // const AuthRouter = require('./Routers/AuthRouter');
// // const ProductRouter = require('./Routers/ProductRouter');

// // // Initialize express app
// // const app = express();

// // // Enable CORS for React app (running on localhost:3000)
// // app.use(cors({
// //   origin: 'http://localhost:3000',  // React app's URL
// //   methods: ['GET', 'POST'],        // Allowed methods
// // }));

// // // Load environment variables from .env file
// // require('dotenv').config();

// // // MongoDB connection
// // require('./models/db.js');

// // // Define PORT variable
// // const PORT = process.env.PORT || 8080;

// // // Test route to check server health
// // app.get('/ping', (req, res) => {
// //   res.send('Hello from the backend!');
// // });

// // // Middleware setup
// // app.use(bodyParser.json());  // To parse JSON bodies in requests

// // // Route Setup
// // app.use('/auth', AuthRouter);  // Authentication-related routes
// // app.use('/products', ProductRouter);  // Assuming you have a ProductRouter to handle product routes

// // // Start the server
// // app.listen(PORT, () => {
// //   console.log(`Server is running on port ${PORT}`);
// // });
// // index.js
// require('dotenv').config();
// const express = require('express');
// const app = express();
// const bodyParser = require('body-parser');
// const cors = require('cors');
// const AuthRouter = require('./Routers/AuthRouter');
// const MatchmakingRouter = require('./Routers/matchmakingRoutes');
// //const ProductRouter = require('./Routers/ProductRouter');

// // Load environment variables from .env file
// //require('dotenv').config();

// // Import DB connection (this will automatically connect to MongoDB)
// require('./models/db');  // This establishes the MongoDB connection

// // Initialize express app
// //const app = express();

// // Enable CORS for React app (running on localhost:3000)
// // app.use(cors({
// //   origin: 'http://localhost:3000',  // React app's URL
// //   methods: ['GET', 'POST'],        // Allowed methods
// // }));onst cors = require('cors');
// app.use(cors('http://localhost:3000/'));


// // Define PORT variable
// const PORT = process.env.PORT || 7400;

// // Test route to check server health
// app.get('/ping', (req, res) => {
//   res.send('Hello from the backend! Bhumi here');
// });

// // Middleware setup
// app.use(bodyParser.json());  // To parse JSON bodies in requests

// // Route Setup
// app.use('/auth', AuthRouter);  // Authentication-related routes
// //app.use('/products', ProductRouter);  // Assuming you have a ProductRouter for product-related routes

// app.use('/api', MatchmakingRouter); // Add this line for matchmaking

// // Start the server
// app.listen(PORT, () => {
//   console.log(`Server is running on port ${PORT}`);
// });

require('dotenv').config();
const express = require('express');
const app = express();
const bodyParser = require('body-parser');
const cors = require('cors');
const AuthRouter = require('./Routers/AuthRouter');
const matchmakingRoutes = require('./Routers/matchmakingRoutes');

// Connect to MongoDB
require('./models/db');

//  Proper CORS setup for React frontend
app.use(cors({
  origin: 'http://localhost:3000',
  methods: ['GET', 'POST'],
}));

//  Middleware
app.use(bodyParser.json());

// Test Route
app.get('/ping', (req, res) => {
  res.send('Hello from the backend! Bhumi here');
});

// Routes
app.use('/auth', AuthRouter);  // Register, login, profile
app.use('/api', matchmakingRoutes);  // For matchmaking: /api/get-matches

//  Start Server
const PORT = process.env.PORT || 7400;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

// 