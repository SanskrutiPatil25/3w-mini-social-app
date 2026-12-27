import { useEffect, useRef, useState } from 'react';
import api, { errorText } from '../services/api';

export default function CreatePost({ onCreated }) {
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const picker = useRef();
  useEffect(() => {
    if (!file) return setPreview('');
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const clear = () => { setFile(null); picker.current.value = ''; };
  async function submit(e) {
    e.preventDefault();
    const data = new FormData();
    data.append('text', text);
    if (file) data.append('image', file);
    setBusy(true); setError('');
    try { onCreated((await api.post('/posts', data)).data); setText(''); clear(); }
    catch (err) { setError(errorText(err)); }
    setBusy(false);
  }
  return (
    <form className="card" onSubmit={submit} id="create">
      <h2>Create Post</h2>
      <textarea placeholder="What's on your mind?" value={text} maxLength={2000} onChange={(e) => setText(e.target.value)} />
      {preview && <div><img className="photo" src={preview} alt="Preview" /><button type="button" className="link" onClick={clear}>Remove image</button></div>}
      {error && <p className="error">{error}</p>}
      <div className="row between">
        <button type="button" className="link" onClick={() => picker.current.click()}>📷 Photo</button>
        <input ref={picker} type="file" accept="image/jpeg,image/png,image/gif,image/webp" hidden onChange={(e) => setFile(e.target.files[0] || null)} />
        <button className="btn" disabled={busy || (!text.trim() && !file)}>{busy ? 'Posting…' : '➤ Post'}</button>
      </div>
    </form>
  );
}
