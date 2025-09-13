import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Table, Badge } from 'react-bootstrap';
import axios from 'axios';

const PublicOrderForm = () => {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [customerData, setCustomerData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    shippingAddress: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'USA'
    }
  });
  const [alert, setAlert] = useState({ show: false, message: '', variant: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await axios.get('/api/products');
      // Only show products that are in stock
      setProducts(response.data.filter(product => product.stock > 0));
    } catch (error) {
      showAlert('Error loading products', 'danger');
    }
  };

  const showAlert = (message, variant) => {
    setAlert({ show: true, message, variant });
    setTimeout(() => setAlert({ show: false, message: '', variant: '' }), 5000);
  };

  const addToCart = (product, quantity) => {
    const existingItem = cart.find(item => item.product._id === product._id);
    
    if (existingItem) {
      setCart(cart.map(item => 
        item.product._id === product._id 
          ? { ...item, quantity: item.quantity + quantity }
          : item
      ));
    } else {
      setCart([...cart, { product, quantity }]);
    }
    
    showAlert(`${product.name} added to cart!`, 'success');
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.product._id !== productId));
  };

  const updateCartQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    
    setCart(cart.map(item => 
      item.product._id === productId 
        ? { ...item, quantity }
        : item
    ));
  };

  const calculateTotal = () => {
    return cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (cart.length === 0) {
      showAlert('Please add items to your cart before placing an order', 'warning');
      return;
    }

    setLoading(true);

    try {
      const orderData = {
        ...customerData,
        items: cart.map(item => ({
          product: item.product._id,
          quantity: item.quantity
        }))
      };

      await axios.post('/api/orders', orderData);
      
      showAlert('Order placed successfully! You will receive a confirmation email shortly.', 'success');
      
      // Reset form
      setCart([]);
      setCustomerData({
        customerName: '',
        customerEmail: '',
        customerPhone: '',
        shippingAddress: {
          street: '',
          city: '',
          state: '',
          zipCode: '',
          country: 'USA'
        }
      });
      
      // Refresh products to update stock
      fetchProducts();
      
    } catch (error) {
      showAlert(error.response?.data?.message || 'Error placing order', 'danger');
    }
    
    setLoading(false);
  };

  const handleCustomerDataChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('shippingAddress.')) {
      const addressField = name.split('.')[1];
      setCustomerData({
        ...customerData,
        shippingAddress: {
          ...customerData.shippingAddress,
          [addressField]: value
        }
      });
    } else {
      setCustomerData({
        ...customerData,
        [name]: value
      });
    }
  };

  return (
    <Container className="mt-4">
      <Row className="mb-5">
        <Col>
          <div className="text-center fade-in">
            <h1 className="text-gradient mb-3">🛒 Welcome to Our Store</h1>
            <p className="lead text-muted">Discover amazing products and place your order with ease</p>
          </div>
        </Col>
      </Row>

      {alert.show && (
        <Alert variant={alert.variant} className="mb-4">
          {alert.message}
        </Alert>
      )}

      <Row>
        {/* Products Catalog */}
        <Col lg={8} className="mb-4">
          <Card className="slide-in">
            <Card.Header className="d-flex align-items-center justify-content-between">
              <div className="d-flex align-items-center">
                <span className="me-2" style={{ fontSize: '1.5rem' }}>📦</span>
                <h4 className="mb-0">Available Products</h4>
              </div>
              <span className="badge bg-primary">{products.length} Products</span>
            </Card.Header>
            <Card.Body>
              {products.length > 0 ? (
                <Row>
                  {products.map(product => (
                    <Col xl={4} lg={6} md={6} key={product._id} className="mb-4">
                      <Card className="product-card h-100 position-relative">
                        <Badge 
                          bg={product.stock <= product.lowStockThreshold ? 'warning' : 'success'} 
                          className="stock-badge"
                        >
                          {product.stock} left
                        </Badge>
                        <Card.Body className="d-flex flex-column">
                          <div className="mb-3">
                            <Card.Title className="h5 text-primary">{product.name}</Card.Title>
                            <Card.Text className="text-muted small flex-grow-1">
                              {product.description}
                            </Card.Text>
                          </div>
                          <div className="mt-auto">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                              <div className="product-price">₹{product.price.toFixed(2)}</div>
                              <Badge bg="light" text="dark" className="small">
                                {product.category}
                              </Badge>
                            </div>
                            <Button
                              variant="primary"
                              onClick={() => addToCart(product, 1)}
                              className="w-100"
                              disabled={product.stock === 0}
                            >
                              {product.stock === 0 ? (
                                <>🚫 Out of Stock</>
                              ) : (
                                <>🛒 Add to Cart</>
                              )}
                            </Button>
                          </div>
                        </Card.Body>
                      </Card>
                    </Col>
                  ))}
                </Row>
              ) : (
                <div className="text-center py-5">
                  <div className="display-1 opacity-25 mb-4">🏪</div>
                  <h4 className="text-muted mb-3">Store Temporarily Closed</h4>
                  <p className="text-muted">No products are available at the moment. Please check back later!</p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Shopping Cart & Order Form */}
        <Col lg={4}>
          <div className="sticky-top" style={{ top: '2rem' }}>
            <Card className="mb-4 fade-in">
              <Card.Header className="d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center">
                  <span className="me-2" style={{ fontSize: '1.5rem' }}>🛍️</span>
                  <h5 className="mb-0">Your Cart</h5>
                </div>
                <Badge bg="primary">{cart.length} items</Badge>
              </Card.Header>
              <Card.Body>
                {cart.length === 0 ? (
                  <div className="text-center py-4">
                    <div className="display-4 opacity-25 mb-3">🛒</div>
                    <p className="text-muted">Your cart is empty</p>
                    <small className="text-muted">Add some products to get started!</small>
                  </div>
                ) : (
                  <>
                    <div className="cart-items mb-3" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                      {cart.map(item => (
                        <div key={item.product._id} className="cart-item">
                          <div className="d-flex justify-content-between align-items-start mb-2">
                            <div className="flex-grow-1">
                              <div className="fw-bold">{item.product.name}</div>
                              <div className="text-muted small">₹{item.product.price.toFixed(2)} each</div>
                            </div>
                            <Button
                              size="sm"
                              variant="outline-danger"
                              onClick={() => removeFromCart(item.product._id)}
                              title="Remove from cart"
                            >
                              <i className="fas fa-times"></i>
                            </Button>
                          </div>
                          <div className="d-flex justify-content-between align-items-center">
                            <Form.Control
                              type="number"
                              size="sm"
                              style={{ width: '80px' }}
                              value={item.quantity}
                              min="1"
                              max={item.product.stock}
                              onChange={(e) => updateCartQuantity(item.product._id, parseInt(e.target.value))}
                            />
                            <div className="fw-bold text-success">
                              ₹{(item.product.price * item.quantity).toFixed(2)}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="border-top pt-3">
                      <div className="d-flex justify-content-between align-items-center">
                        <h5 className="mb-0">Total:</h5>
                        <h4 className="mb-0 text-success">₹{calculateTotal().toFixed(2)}</h4>
                      </div>
                    </div>
                  </>
                )}
              </Card.Body>
            </Card>

          {/* Customer Information Form */}
          {cart.length > 0 && (
            <Card>
              <Card.Header>
                <h5>📋 Customer Information</h5>
              </Card.Header>
              <Card.Body>
                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-3">
                    <Form.Label>Full Name</Form.Label>
                    <Form.Control
                      type="text"
                      name="customerName"
                      value={customerData.customerName}
                      onChange={handleCustomerDataChange}
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Email</Form.Label>
                    <Form.Control
                      type="email"
                      name="customerEmail"
                      value={customerData.customerEmail}
                      onChange={handleCustomerDataChange}
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Phone</Form.Label>
                    <Form.Control
                      type="tel"
                      name="customerPhone"
                      value={customerData.customerPhone}
                      onChange={handleCustomerDataChange}
                      required
                    />
                  </Form.Group>

                  <h6>Shipping Address</h6>
                  <Form.Group className="mb-3">
                    <Form.Control
                      type="text"
                      name="shippingAddress.street"
                      value={customerData.shippingAddress.street}
                      onChange={handleCustomerDataChange}
                      placeholder="Street Address"
                      required
                    />
                  </Form.Group>

                  <Row>
                    <Col>
                      <Form.Group className="mb-3">
                        <Form.Control
                          type="text"
                          name="shippingAddress.city"
                          value={customerData.shippingAddress.city}
                          onChange={handleCustomerDataChange}
                          placeholder="City"
                          required
                        />
                      </Form.Group>
                    </Col>
                    <Col>
                      <Form.Group className="mb-3">
                        <Form.Control
                          type="text"
                          name="shippingAddress.state"
                          value={customerData.shippingAddress.state}
                          onChange={handleCustomerDataChange}
                          placeholder="State"
                          required
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <Form.Group className="mb-3">
                    <Form.Control
                      type="text"
                      name="shippingAddress.zipCode"
                      value={customerData.shippingAddress.zipCode}
                      onChange={handleCustomerDataChange}
                      placeholder="ZIP Code"
                      required
                    />
                  </Form.Group>

                  <Button
                    type="submit"
                    variant="success"
                    className="w-100"
                    disabled={loading}
                  >
                    {loading ? 'Placing Order...' : `Place Order - ₹${calculateTotal().toFixed(2)}`}
                  </Button>
                </Form>
              </Card.Body>
            </Card>
          )}
          </div>
        </Col>
      </Row>
    </Container>
  );
};

export default PublicOrderForm;