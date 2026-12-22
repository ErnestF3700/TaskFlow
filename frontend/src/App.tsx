
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';

import './App.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Strona główna przekierowuje do logowania */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Logowanie */}
        <Route path="/login" element={<Login />} />

        {/* Rejestracja */}
        <Route path="/register" element={<Register />} />

        {/* Dashboard */}
        <Route path="/dashboard" element={<Dashboard />} />

        {/* Nieznany adres */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
