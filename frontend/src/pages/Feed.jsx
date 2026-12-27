import { useEffect, useRef, useState } from 'react';
import api, { errorText } from '../services/api';
import { useAuth } from '../context/AuthContext';
import CreatePost from '../components/CreatePost';
import PostCard from '../components/PostCard';
import Avatar from '../components/Avatar';

const tabs = [['new', 'All Post'], ['liked', 'Most Liked'], ['commented', 'Most Commented']];

export default function Feed() {
  const { user, logout } = useAuth();
  const [posts, setPosts] = useState([]);
  const [sort, setSort] = useState('new');
  const [input, setInput] = useState('');
  const [query, setQuery] = useState({ q: '', n: 0 });
  const [page, setPage] = useState(1);
  const [more, setMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const latest = useRef(0);

  async function load(p) {
    const id = ++latest.current; // ignore out-of-date responses
    setLoading(true); setError('');
    try {
      const { data } = await api.get('/posts', { params: { page: p, sort, q: query.q } });
      if (id !== latest.current) return;
      setPosts((old) => p === 1 ? data.posts : [...old, ...data.posts.filter((x) => !old.some((o) => o._id === x._id))]);
      setPage(p); setMore(data.hasMore);
    } catch (e) {
      if (id !== latest.current) return;
      if (e.response?.status === 401) return logout();
      setError(errorText(e));
    }
    setLoading(false);
  }
  useEffect(() => { setPosts([]); load(1); }, [sort, query]);

  const change = (post) => setPosts((all) => all.map((p) => p._id === post._id ? post : p));
  const created = (post) => {
    if (sort === 'new' && !query.q) setPosts((all) => [post, ...all]);
    else { setSort('new'); setInput(''); setQuery({ q: '', n: query.n + 1 }); }
  };
  return (
    <>
      <main className="wrap">
        <div className="row between"><h1>Social</h1><Avatar name={user.fullName} /></div>
        <form className="row" onSubmit={(e) => { e.preventDefault(); setQuery({ q: input.trim(), n: query.n + 1 }); }}>
          <input className="input grow" placeholder="Search posts..." value={input} onChange={(e) => setInput(e.target.value)} />
          <button className="round" aria-label="Search">🔍</button>
        </form>
        <CreatePost onCreated={created} />
        <nav className="tabs">{tabs.map(([k, label]) => <button key={k} className={sort === k ? 'on' : ''} onClick={() => setSort(k)}>{label}</button>)}</nav>
        {posts.map((p) => <PostCard key={p._id} post={p} onChange={change} onDelete={(id) => setPosts((all) => all.filter((x) => x._id !== id))} />)}
        {loading && <p className="note">Loading posts…</p>}
        {error && <p className="note error">{error} <button className="link" onClick={() => load(1)}>Retry</button></p>}
        {!loading && !error && !posts.length && <p className="note">No posts found. Write the first one above.</p>}
        {more && !loading && <button className="btn" onClick={() => load(page + 1)}>Load more</button>}
      </main>
      <footer className="bottom">
        <button className="on" onClick={() => scrollTo({ top: 0, behavior: 'smooth' })}>🌐<span>Social</span></button>
        <button onClick={() => document.querySelector('#create textarea').focus()}>➕<span>Post</span></button>
        <button onClick={logout}>⎋<span>Logout</span></button>
      </footer>
    </>
  );
}
