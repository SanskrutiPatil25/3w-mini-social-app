import { useState } from 'react';
import api, { errorText } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';

export default function PostCard({ post, onChange, onDelete }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const liked = post.likes.some((l) => l._id === user._id);
  const author = post.user?.fullName || 'Deleted user';
  async function run(action) {
    setBusy(true); setError('');
    try { await action(); } catch (e) { setError(errorText(e)); }
    setBusy(false);
  }
  const like = () => run(async () => onChange((await api.post(`/posts/${post._id}/like`)).data));
  const remove = () => run(async () => { await api.delete(`/posts/${post._id}`); onDelete(post._id); });
  const send = (e) => {
    e.preventDefault();
    run(async () => { onChange((await api.post(`/posts/${post._id}/comments`, { text })).data); setText(''); });
  };
  return (
    <article className="card">
      <header className="row">
        <Avatar name={author} />
        <div className="grow"><strong>{author}</strong><small>{new Date(post.createdAt).toLocaleString()}</small></div>
        {post.user?._id === user._id && <button className="link" onClick={remove} disabled={busy}>Delete</button>}
      </header>
      {post.text && <p>{post.text}</p>}
      {post.imageUrl && <img className="photo" src={post.imageUrl} alt={`Posted by ${author}`} loading="lazy" />}
      <div className="row actions">
        <button className={liked ? 'liked' : ''} onClick={like} disabled={busy} aria-pressed={liked}>{liked ? '♥' : '♡'} {post.likes.length}</button>
        <button onClick={() => setOpen(!open)} aria-expanded={open}>💬 {post.comments.length}</button>
      </div>
      {post.likes.length > 0 && <small>Liked by {post.likes.map((l) => l.fullName).join(', ')}</small>}
      {post.comments.length > 0 && !open && <small>Commented: {[...new Set(post.comments.map((c) => c.username))].join(', ')}</small>}
      {open && (
        <section>
          {post.comments.map((c) => (
            <div className="comment" key={c._id}><strong>{c.username}</strong> {c.text}<small>{new Date(c.createdAt).toLocaleString()}</small></div>
          ))}
          <form className="row" onSubmit={send}>
            <input className="input grow" placeholder="Write a comment" value={text} maxLength={500} onChange={(e) => setText(e.target.value)} />
            <button className="btn" disabled={busy || !text.trim()}>Send</button>
          </form>
        </section>
      )}
      {error && <p className="error">{error}</p>}
    </article>
  );
}
