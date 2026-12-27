import Post from '../models/Post.js';
import User from '../models/User.js';
import { upload } from '../config/cloudinary.js';

const fill = [{ path: 'user', select: 'fullName' }, { path: 'likes', select: 'fullName' }];
const one = (id) => Post.findById(id).populate(fill);
const missing = (res) => res.status(404).json({ message: 'Post not found' });

// GET /api/posts?page=1&sort=new|liked|commented&q=text
export async function list(req, res) {
  const page = Math.max(parseInt(req.query.page) || 1, 1), limit = 10;
  const q = String(req.query.q || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = q ? { text: { $regex: q, $options: 'i' } } : {};
  const field = { liked: 'likes', commented: 'comments' }[req.query.sort];
  const stages = [{ $match: match }];
  if (field) stages.push({ $addFields: { n: { $size: `$${field}` } } });
  stages.push({ $sort: { ...(field && { n: -1 }), createdAt: -1 } }, { $skip: (page - 1) * limit }, { $limit: limit });
  const [docs, total] = await Promise.all([Post.aggregate(stages), Post.countDocuments(match)]);
  res.json({ posts: await Post.populate(docs, fill), hasMore: page * limit < total });
}
export async function get(req, res) {
  const post = await one(req.params.id);
  post ? res.json(post) : missing(res);
}
export async function create(req, res) {
  const text = String(req.body?.text || '').trim();
  if (!text && !req.file) return res.status(400).json({ message: 'Add text or an image' });
  if (text.length > 2000) return res.status(400).json({ message: 'Post is too long' });
  const imageUrl = req.file ? await upload(req.file.buffer) : '';
  const post = await Post.create({ user: req.userId, text, imageUrl });
  res.status(201).json(await one(post._id));
}
export async function remove(req, res) {
  const post = await Post.findById(req.params.id);
  if (!post) return missing(res);
  if (!post.user.equals(req.userId)) return res.status(403).json({ message: 'You can only delete your own post' });
  await post.deleteOne();
  res.status(204).end();
}
// Atomic toggle, so a user can never like twice
export async function like(req, res) {
  const id = req.params.id;
  const added = await Post.findOneAndUpdate({ _id: id, likes: { $ne: req.userId } }, { $addToSet: { likes: req.userId } });
  if (!added && !(await Post.findByIdAndUpdate(id, { $pull: { likes: req.userId } }))) return missing(res);
  res.json(await one(id));
}
export async function comment(req, res) {
  const text = String(req.body?.text || '').trim();
  if (!text || text.length > 500) return res.status(400).json({ message: 'Comment must be 1 to 500 characters' });
  const u = await User.findById(req.userId);
  if (!u) return res.status(401).json({ message: 'User not found' });
  const post = await Post.findByIdAndUpdate(req.params.id, { $push: { comments: { user: u._id, username: u.fullName, text } } });
  post ? res.status(201).json(await one(post._id)) : missing(res);
}
