import { useState } from 'react';
import axios from 'axios';
import Router from 'next/router';

export default function Login(){
  const [email,setEmail]=useState('admin@acme.test');
  const [password,setPassword]=useState('password');
  const [error,setError]=useState('');

  async function submit(e){
    e.preventDefault();
    try {
      const res = await axios.post((process.env.NEXT_PUBLIC_API_URL||'http://localhost:4000')+'/auth/login',{ email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('tenant', JSON.stringify(res.data.user.tenant));
      Router.push('/notes');
    } catch (e) {
      setError(e.response?.data?.error || 'Login failed');
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <form onSubmit={submit} className="p-8 bg-white shadow rounded w-96">
        <h1 className="text-xl font-bold mb-4">SaaS Notes - Login</h1>
        <input className="w-full p-2 mb-2 border" value={email} onChange={e=>setEmail(e.target.value)} />
        <input className="w-full p-2 mb-2 border" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button className="w-full bg-blue-600 text-white py-2 rounded">Login</button>
        {error && <p className="text-red-600 mt-2">{error}</p>}
      </form>
    </div>
  );
}
