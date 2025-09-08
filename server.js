const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// ✅ Connect MongoDB
const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/sindisahib';
mongoose.connect(mongoURI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB Connected Successfully to:', mongoURI))
.catch(err => console.error('❌ DB Error:', err));

// ✅ Import Routes
const messageRoutes = require('./routes/messageRoutes');
const businessRoutes = require('./routes/bussinessRoutes');
const userRoutes = require('./routes/userRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
<<<<<<< HEAD

// ✅ Setup API Routes
app.use('/api/messages', messageRoutes);
app.use('/api/bussiness', businessRoutes);
app.use('/api/users', userRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/feedback', feedbackRoutes);
=======
const uploadRoutes = require('./routes/uploadRoutes');

// ✅ Setup API Routes
app.use('/api/messages', messageRoutes);
app.use('/api/business', businessRoutes); // Fixed spelling from 'bussiness' to 'business'
app.use('/api/bussiness', businessRoutes); // Keep old route for backward compatibility
app.use('/api/users', userRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/uploads', express.static(path.join(__dirname, 'uploads'))); // To serve uploaded images
>>>>>>> 8184d6a (Updated backend code)

// ✅ Default Route
app.get('/', (req, res) => {
  res.send('🚀 Server is running...');
});

// ✅ Ping Route for uptime checks
app.get('/ping', (req, res) => {
<<<<<<< HEAD
  res.status(200).send('pong');
=======
  res.status(200).json({ status: 'ok', message: 'pong' });
});

// ✅ Global Error Handler
app.use((error, req, res, next) => {
  console.error('❌ Global Error:', error);
  
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({ 
      error: 'Invalid JSON format',
      message: 'Please check your request body format'
    });
  }
  
  res.status(500).json({ 
    error: 'Internal server error',
    message: error.message || 'Something went wrong'
  });
});

// ✅ 404 Handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    error: 'Route not found',
    message: `Cannot ${req.method} ${req.originalUrl}`
  });
>>>>>>> 8184d6a (Updated backend code)
});

// ✅ Start the server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
