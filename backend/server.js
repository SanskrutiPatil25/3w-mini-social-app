
import 'dotenv/config';
import { setServers } from 'node:dns';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import auth from './routes/auth.js';
import posts from './routes/posts.js';

// Use Google DNS for MongoDB Atlas SRV lookups
setServers(['8.8.8.8', '8.8.4.4']);

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL?.split(',') }));
app.use(express.json());

app.use('/api/auth', auth);
app.use('/api/posts', posts);

app.use((req, res) =>
  res.status(404).json({ message: 'Route not found' })
);

// Express 5 forwards async errors here
app.use((err, req, res, next) => {
  const bad = ['ValidationError', 'CastError', 'MulterError'].includes(err.name);
  const status = err.status || (bad ? 400 : 500);

  if (status === 500) console.error(err);

  res.status(status).json({
    message: status === 500 ? 'Server error' : err.message
  });
});

await mongoose.connect(process.env.MONGO_URI);

console.log('MongoDB connected successfully');

app.listen(process.env.PORT || 5000, () =>
  console.log('API running')
);
