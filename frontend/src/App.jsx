import { Link, Route, Routes, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import StaffDashboard from './pages/StaffDashboard.jsx'
import ClientDashboard from './pages/ClientDashboard.jsx'
import Account from './pages/Account.jsx'

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/staff" element={
            <ProtectedRoute roles={['ADMIN', 'LOAN_OFFICER', 'MANAGING_DIRECTOR']}><StaffDashboard /></ProtectedRoute>} />
          <Route path="/my-loans" element={
            <ProtectedRoute roles={['CLIENT']}><ClientDashboard /></ProtectedRoute>} />
          <Route path="/account" element={<ProtectedRoute><Account /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="footer">LoanDesk · Loan Management System</footer>
    </>
  )
}
