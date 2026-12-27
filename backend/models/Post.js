import mongoose from 'mongoose';
const user = { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true };
const comment = new mongoose.Schema({
  user, username: { type: String, required: true },
  text: { type: String, required: true, trim: true, maxlength: 500 },
  createdAt: { type: Date, default: Date.now },
});
const post = new mongoose.Schema({
  user, text: { type: String, trim: true, default: '', maxlength: 2000 },
  imageUrl: { type: String, default: '' },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: [comment],
}, { timestamps: true });
post.index({ createdAt: -1 });
export default mongoose.model('Post', post);
