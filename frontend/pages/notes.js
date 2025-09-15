import { useEffect, useState } from 'react';
import axios from 'axios';
import Router from 'next/router';

export default function Notes(){
  const [notes,setNotes] = useState([]);
  const [title,setTitle] = useState('');
  const [content,setContent] = useState('');
  const [tenant,setTenant] = useState(null);
  const [error,setError] = useState('');

  useEffect(()=> {
    const t = localStorage.getItem('token');
    const tn = localStorage.getItem('tenant');
    if(!t){ Router.push('/'); return; }
    if(tn) setTenant(JSON.parse(tn));
    fetchNotes();
  },[]);

  async function fetchNotes(){
    try{
      const token = localStorage.getItem('token');
      const res = await axios.get((process.env.NEXT_PUBLIC_API_URL||'http://localhost:4000')+'/notes', { headers: { Authorization: 'Bearer '+token }});
      setNotes(res.data);
    }catch(e){
      console.error(e);
    }
  }

  async function createNote(e){
    e.preventDefault();
    try{
      const token = localStorage.getItem('token');
      await axios.post((process.env.NEXT_PUBLIC_API_URL||'http://localhost:4000')+'/notes', { title, content }, { headers: { Authorization: 'Bearer '+token }});
      setTitle(''); setContent('');
      fetchNotes();
    }catch(e){
      setError(e.response?.data?.error || 'Error');
    }
  }

  async function del(id){
    const token = localStorage.getItem('token');
    await axios.delete((process.env.NEXT_PUBLIC_API_URL||'http://localhost:4000')+'/notes/'+id, { headers: { Authorization: 'Bearer '+token }});
    fetchNotes();
  }

  async function upgrade(){
    const token = localStorage.getItem('token');
    const slug = tenant?.slug;
    try{
      await axios.post((process.env.NEXT_PUBLIC_API_URL||'http://localhost:4000')+`/tenants/${slug}/upgrade`, {}, { headers: { Authorization: 'Bearer '+token }});
      // refresh tenant stored in localStorage by re-logging in
      Router.push('/');
    }catch(e){
      setError(e.response?.data?.error || 'Upgrade failed');
    }
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Notes {tenant?.name && <> — {tenant.name} ({tenant.plan})</>}</h1>
        <button onClick={()=>{ localStorage.clear(); Router.push('/') }} className="text-sm">Logout</button>
      </div>

      <form onSubmit={createNote} className="mb-4">
        <input placeholder="Title" className="border p-2 w-full mb-2" value={title} onChange={e=>setTitle(e.target.value)} />
        <textarea placeholder="Content" className="border p-2 w-full mb-2" value={content} onChange={e=>setContent(e.target.value)} />
        <div className="flex gap-2">
          <button className="bg-blue-600 text-white px-4 py-2 rounded">Create</button>
          {tenant?.plan === 'FREE' && <button type="button" onClick={upgrade} className="bg-yellow-500 px-4 py-2 rounded">Upgrade to Pro</button>}
        </div>
      </form>

      {error && <p className="text-red-600">{error}</p>}

      <div className="space-y-3">
        {notes.map(n=>(
          <div key={n.id} className="border p-3 rounded">
            <div className="flex justify-between">
              <strong>{n.title}</strong>
              <button onClick={()=>del(n.id)} className="text-sm text-red-600">Delete</button>
            </div>
            <p className="text-sm text-gray-700">{n.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
