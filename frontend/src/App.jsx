import React from 'react'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import OwnerDashboard from './pages/OwnerDashboard'
import CustomerTable from './pages/CustomerTable'

export default function App(){
  return (
    <BrowserRouter>
      <div className="app">
        <Routes>
          <Route path="/" element={<div style={{padding:20}}>
            <h2>Pool Table Demo</h2>
            <Link to="/owner">Owner Dashboard</Link>
            </div>} />
          <Route path="/owner/*" element={<OwnerDashboard/>} />
          <Route path="/table/:tableId" element={<CustomerTable/>} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
