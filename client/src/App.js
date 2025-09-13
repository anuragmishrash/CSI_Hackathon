import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Container, Spinner } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import './styles/custom.css';

import { AuthProvider, useAuth } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import Products from './components/Products';
import Orders from './components/Orders';
import Alerts from './components/Alerts';
import Login from './components/Login';
import Register from './components/Register';
import PublicOrderForm from './components/PublicOrderForm';

const AuthenticatedApp = () => {
  const { isAuthenticated, loading } = useAuth();
  const [showRegister, setShowRegister] = useState(false);

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="text-center text-white">
          <Spinner animation="border" role="status" className="mb-3" style={{ color: 'white' }}>
            <span className="visually-hidden">Loading...</span>
          </Spinner>
          <h4 className="fw-light">Loading Smart Inventory...</h4>
          <p className="opacity-75">Please wait while we prepare your dashboard</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return showRegister ? (
      <Register onSwitchToLogin={() => setShowRegister(false)} />
    ) : (
      <Login onSwitchToRegister={() => setShowRegister(true)} />
    );
  }

  return (
    <Router>
      <div className="App">
        <Navbar />
        <Container fluid className="mt-4">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/products" element={<Products />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/shop" element={<PublicOrderForm />} />
          </Routes>
        </Container>
      </div>
    </Router>
  );
};

function App() {
  return (
    <AuthProvider>
      <AuthenticatedApp />
    </AuthProvider>
  );
}

export default App;
