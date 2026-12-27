import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const send = (res, u, status = 200) => res.status(status).json({
  token: jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' }),
  user: { _id: u._id, fullName: u.fullName, email: u.email },
});
export async function signup(req, res) {
  const { fullName, email, password, confirmPassword } = req.body || {};
  if (![fullName, email, password].every((v) => typeof v === 'string' && v.trim()))
    return res.status(400).json({ message: 'All fields are required' });
  if (password.length < 6 || password !== confirmPassword)
    return res.status(400).json({ message: 'Passwords must match and have 6+ characters' });
  if (await User.exists({ email: email.trim().toLowerCase() }))
    return res.status(409).json({ message: 'Email already registered' });
  send(res, await User.create({ fullName, email, password: await bcrypt.hash(password, 10) }), 201);
}
export async function login(req, res) {
  const { email, password } = req.body || {};
  const u = await User.findOne({ email: String(email).trim().toLowerCase() }).select('+password');
  if (!u || !(await bcrypt.compare(String(password), u.password)))
    return res.status(401).json({ message: 'Invalid email or password' });
  send(res, u);
}
export async function me(req, res) {
  const u = await User.findById(req.userId);
  u ? res.json({ user: u }) : res.status(401).json({ message: 'User not found' });
}
