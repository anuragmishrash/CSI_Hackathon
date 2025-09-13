import React from 'react';
import { Navbar as BootstrapNavbar, Nav, Container, NavDropdown } from 'react-bootstrap';
import { LinkContainer } from 'react-router-bootstrap';
import { useAuth } from '../contexts/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <BootstrapNavbar bg="dark" variant="dark" expand="lg" className="shadow-lg">
      <Container>
        <BootstrapNavbar.Brand href="/" className="fw-bold">
          <span style={{ fontSize: '1.5rem' }}>📦</span> Smart Inventory Manager
        </BootstrapNavbar.Brand>
        <BootstrapNavbar.Toggle aria-controls="basic-navbar-nav" />
        <BootstrapNavbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <LinkContainer to="/">
              <Nav.Link>Dashboard</Nav.Link>
            </LinkContainer>
            <LinkContainer to="/products">
              <Nav.Link>Products</Nav.Link>
            </LinkContainer>
            <LinkContainer to="/orders">
              <Nav.Link>Orders</Nav.Link>
            </LinkContainer>
            <LinkContainer to="/alerts">
              <Nav.Link>Alerts</Nav.Link>
            </LinkContainer>
            <LinkContainer to="/shop">
              <Nav.Link>🛒 Customer Shop</Nav.Link>
            </LinkContainer>
          </Nav>
          
          <Nav>
            <NavDropdown 
              title={
                <span className="d-flex align-items-center">
                  <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center me-2" 
                       style={{ width: '32px', height: '32px', fontSize: '14px' }}>
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="d-none d-md-block">
                    <div className="fw-bold">{user?.name}</div>
                    <small className="text-muted">{user?.role}</small>
                  </div>
                </span>
              } 
              id="user-dropdown"
              align="end"
            >
              <NavDropdown.Header>
                <div className="text-center">
                  <div className="fw-bold">{user?.name}</div>
                  <small className="text-muted">{user?.email}</small>
                </div>
              </NavDropdown.Header>
              <NavDropdown.Divider />
              <NavDropdown.Item disabled>
                <div className="d-flex align-items-center">
                  <span className="me-2">🏢</span>
                  <small>{user?.businessName}</small>
                </div>
              </NavDropdown.Item>
              <NavDropdown.Item disabled>
                <div className="d-flex align-items-center">
                  <span className="me-2">👤</span>
                  <small>{user?.role.toUpperCase()}</small>
                </div>
              </NavDropdown.Item>
              <NavDropdown.Divider />
              <NavDropdown.Item onClick={handleLogout} className="text-danger">
                <div className="d-flex align-items-center">
                  <span className="me-2">🚪</span>
                  Logout
                </div>
              </NavDropdown.Item>
            </NavDropdown>
          </Nav>
        </BootstrapNavbar.Collapse>
      </Container>
    </BootstrapNavbar>
  );
};

export default Navbar;