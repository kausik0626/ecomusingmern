const express = require('express');
const dotenv = require('dotenv').config();
const cors = require('cors');
const connectDB = require('./config/db');
const User = require('./models/userModel');
const bcrypt = require('bcryptjs');

const PORT = process.env.PORT || 5000;

connectDB();
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// This line is critical. It must be '/api/users' (plural).
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/gifts', require('./routes/giftRoutes'));

app.listen(PORT, () => console.log(`Server started on port ${PORT}`));