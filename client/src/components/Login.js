import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { useAuth } from '../contexts/AuthContext';

const Login = ({ onSwitchToRegister }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [alert, setAlert] = useState({ show: false, message: '', variant: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const showAlert = (message, variant) => {
    setAlert({ show: true, message, variant });
    setTimeout(() => setAlert({ show: false, message: '', variant: '' }), 5000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const result = await login(formData.email, formData.password);
    
    if (result.success) {
      showAlert(result.message, 'success');
    } else {
      showAlert(result.message, 'danger');
    }
    
    setLoading(false);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <Container className="mt-5">
      <Row className="justify-content-center">
        <Col md={6} lg={5}>
          <div className="text-center mb-4 fade-in">
            <h1 className="text-gradient mb-2">🔐 Welcome Back</h1>
            <p className="lead text-muted">Sign in to your Smart Inventory account</p>
          </div>
          <Card className="slide-in">
            <Card.Header className="text-center">
              <h4 className="mb-0">Login to Continue</h4>
            </Card.Header>
            <Card.Body>
              {alert.show && (
                <Alert variant={alert.variant} className="mb-3">
                  {alert.message}
                </Alert>
              )}

              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Email Address</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="Enter your email"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Password</Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    placeholder="Enter your password"
                  />
                </Form.Group>

                <Button 
                  variant="primary" 
                  type="submit" 
                  className="w-100 mb-3"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Spinner size="sm" className="me-2" />
                      Logging in...
                    </>
                  ) : (
                    'Login'
                  )}
                </Button>
              </Form>

              <div className="text-center">
                <p className="mb-0">
                  Don't have an account?{' '}
                  <Button 
                    variant="link" 
                    className="p-0"
                    onClick={onSwitchToRegister}
                  >
                    Register here
                  </Button>
                </p>
              </div>
            </Card.Body>
          </Card>

          {/* User Credentials */}
          <Card className="mt-4 glass-effect">
            <Card.Body className="text-center">
              <h6 className="text-primary mb-3">🧪 Test Credentials</h6>
              <div className="row">
                <div className="col-6">
                  <div className="p-3 bg-light rounded">
                    <strong className="text-success">Admin Access</strong>
                    <div className="small text-muted mt-1">
                      vaibhav.suthar@spsu.ac.in<br />
                      <code>vaibhav123</code>
                    </div>
                  </div>
                </div>
                <div className="col-6">
                  <div className="p-3 bg-light rounded">
                    <strong className="text-info">Manager Access</strong>
                    <div className="small text-muted mt-1">
                      vishal.suthar@spsu.ac.in<br />
                      <code>vishal123</code>
                    </div>
                  </div>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Login;