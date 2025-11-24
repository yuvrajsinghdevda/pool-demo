import React, {useEffect, useState} from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'

const API = 'http://localhost:4000'

export default function CustomerTable(){
  const { tableId } = useParams()
  const [info,setInfo] = useState(null)
  const [session,setSession] = useState(null)

  useEffect(()=>{
    fetchInfo()
    const id = setInterval(()=>fetchSession(), 2000)
    return ()=>clearInterval(id)
  },[])

  async function fetchInfo(){
    const r = await axios.get(`${API}/api/table/${tableId}/info`)
    setInfo(r.data)
  }
  async function fetchSession(){
    const r = await axios.get(`${API}/api/table/${tableId}/session`)
    setSession(r.data.session)
  }

  if(!info) return <div style={{padding:20}}>Loading...</div>

  return (
    <div style={{padding:20}}>
      <h2>{info.name} — {info.game}</h2>
      <div style={{fontSize:24,fontWeight:700}}>
        {session ? (
          session.status === 'running' ? (
            <div>
              <div>Running — {Math.ceil(session.elapsedMs/1000)}s</div>
              <div>Bill: ₹{session.total}</div>
            </div>
          ) : (
            <div>Session status: {session.status} <br/> Final bill: ₹{session.bill?.total}</div>
          )
        ) : (
          <div>No active session</div>
        )}
      </div>
    </div>
  )
}
