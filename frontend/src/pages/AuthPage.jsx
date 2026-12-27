import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorText } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ signup }) {
  const { login } = useAuth();
  const [form, setForm] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const field = (name, label, type = 'text') => (
    <input className="input" name={name} type={type} placeholder={label} aria-label={label} required
      minLength={name === 'password' ? 6 : undefined} onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
  );
  async function submit(e) {
    e.preventDefault();
    if (signup && form.password !== form.confirmPassword) return setError('Passwords do not match');
    setBusy(true); setError('');
    try { login((await api.post(`/auth/${signup ? 'signup' : 'login'}`, form)).data); }
    catch (err) { setError(errorText(err)); setBusy(false); }
  }
  return (
    <main className="wrap auth">
      <h1>Social</h1>
      <form className="card" onSubmit={submit}>
        <h2>{signup ? 'Create account' : 'Log in'}</h2>
        {signup && field('fullName', 'Full name')}
        {field('email', 'Email', 'email')}
        {field('password', 'Password', 'password')}
        {signup && field('confirmPassword', 'Confirm password', 'password')}
        {error && <p className="error">{error}</p>}
        <button className="btn solid" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Sign up' : 'Log in'}</button>
        <Link to={signup ? '/login' : '/signup'}>{signup ? 'I already have an account' : 'Create a new account'}</Link>
      </form>
    </main>
  );
}
