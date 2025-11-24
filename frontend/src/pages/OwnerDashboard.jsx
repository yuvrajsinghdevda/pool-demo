import React, {useState} from 'react'
import axios from 'axios'
import QRCode from 'qrcode.react'

const API = 'http://localhost:4000'

export default function OwnerDashboard(){
  const [email,setEmail] = useState('owner@example.com')
  const [password,setPassword] = useState('pass')
  const [ownerId,setOwnerId] = useState(null)
  const [tables,setTables] = useState([])
  const [name,setName] = useState('Pool Table 1')
  const [game,setGame] = useState('Pool')
  const [rate,setRate] = useState(2)

  async function signup(){
    try{
      const r = await axios.post(API + '/api/owner/signup',{email,password})
      setOwnerId(r.data.ownerId)
      alert('Signed up: ' + r.data.ownerId)
    }catch(e){ alert(e.response?.data?.error || e.message) }
  }

  async function login(){
    try{
      const r = await axios.post(API + '/api/owner/login',{email,password})
      setOwnerId(r.data.ownerId)
      fetchTables(r.data.ownerId)
    }catch(e){ alert('Login failed') }
  }

  async function createTable(){
    const r = await axios.post(`${API}/api/owner/${ownerId}/tables`,{name,game,ratePerMinute: rate})
    fetchTables(ownerId)
  }

  async function fetchTables(id){
    const r = await axios.get(`${API}/api/owner/${id}/tables`)
    setTables(r.data.tables)
  }

  async function startTable(id){
    await axios.post(`${API}/api/table/${id}/start`)
    fetchTables(ownerId)
  }
  async function stopTable(id){
    await axios.post(`${API}/api/table/${id}/stop`)
    fetchTables(ownerId)
  }
  async function addItem(id,itemId){
    await axios.post(`${API}/api/table/${id}/add-item`,{itemId, qty:1})
    fetchTables(ownerId)
  }

  return (
    <div style={{padding:20}}>
      <h2>Owner Dashboard (Demo)</h2>
      <div style={{marginBottom:10}}>
        <input value={email} onChange={e=>setEmail(e.target.value)} />
        <input value={password} onChange={e=>setPassword(e.target.value)} />
        <button onClick={signup}>Signup</button>
        <button onClick={login}>Login</button>
      </div>

      <div style={{marginBottom:10}}>
        <input value={name} onChange={e=>setName(e.target.value)} placeholder="Table name" />
        <input value={game} onChange={e=>setGame(e.target.value)} placeholder="Game" />
        <input type="number" value={rate} onChange={e=>setRate(e.target.value)} placeholder="Rate per minute" />
        <button onClick={createTable} disabled={!ownerId}>Create Table</button>
      </div>

      <h3>Your Tables</h3>
      {tables.map(t=> (
        <div key={t.id} style={{border:'1px solid #ddd',padding:10,margin:8}}>
          <div><strong>{t.name}</strong> — {t.game} — ₹{t.ratePerMinute}/min</div>
          <div style={{display:'flex',gap:8,alignItems:'center'}}>
            <button onClick={()=>startTable(t.id)}>Start</button>
            <button onClick={()=>stopTable(t.id)}>Stop</button>
            <div style={{width:120}}>
              <QRCode value={`http://localhost:5173/table/${t.id}`} size={96} />
            </div>
          </div>
          <div>
            <h4>Items Catalog</h4>
            {t.itemsCatalog.map(it=> (
              <div key={it.id} style={{display:'flex',gap:8,alignItems:'center'}}>
                <div>{it.name} — ₹{it.price}</div>
                <button onClick={()=>addItem(t.id,it.id)}>Add</button>
              </div>
            ))}
          </div>
          <div>
            <h4>Session</h4>
            <pre>{JSON.stringify(t.session,null,2)}</pre>
          </div>
        </div>
      ))}
    </div>
  )
}
