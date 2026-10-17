require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.get('/', (req, res) => res.send('ILovePets API running'));
app.use('/api/users', require('./routes/users'));
app.use('/api/pets', require('./routes/pets'));
app.use('/api/reports', require('./routes/reports'));

// Basic error handler so async errors return JSON instead of crashing
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.name === 'ValidationError' ? 400 : 500).json({ error: err.message });
});

connectDB().then(() => {
  app.listen(process.env.PORT || 5000, () =>
    console.log(`Server on port ${process.env.PORT || 5000}`)
  );
});