import { Router } from 'express';
import auth from '../middleware/auth.js';
import { signup, login, me } from '../controllers/auth.js';
export default Router().post('/signup', signup).post('/login', login).get('/me', auth, me);
