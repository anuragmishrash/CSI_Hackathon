import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Alert, Badge, Row, Col, Card, InputGroup } from 'react-bootstrap';
import axios from 'axios';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [orderItems, setOrderItems] = useState([{ product: '', quantity: 1 }]);
  const [customerData, setCustomerData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    shippingAddress: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: ''
    }
  });
  const [alert, setAlert] = useState({ show: false, message: '', variant: '' });
  
  // Search and Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  useEffect(() => {
    fetchOrders();
    fetchProducts();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Filter and search orders whenever orders or filters change
  useEffect(() => {
    let filtered = [...orders];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(order =>
        order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customerEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customerPhone.includes(searchTerm)
      );
    }

    // Apply status filter
    if (statusFilter) {
      filtered = filtered.filter(order => order.status === statusFilter);
    }

    // Apply date filter
    if (dateFilter) {
      const today = new Date();
      const filterDate = new Date();
      
      switch (dateFilter) {
        case 'today':
          filterDate.setHours(0, 0, 0, 0);
          filtered = filtered.filter(order => new Date(order.createdAt) >= filterDate);
          break;
        case 'week':
          filterDate.setDate(today.getDate() - 7);
          filtered = filtered.filter(order => new Date(order.createdAt) >= filterDate);
          break;
        case 'month':
          filterDate.setMonth(today.getMonth() - 1);
          filtered = filtered.filter(order => new Date(order.createdAt) >= filterDate);
          break;
        default:
          break;
      }
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];

      if (sortBy === 'createdAt') {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      } else if (sortBy === 'totalAmount') {
        aValue = parseFloat(aValue);
        bValue = parseFloat(bValue);
      } else if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredOrders(filtered);
  }, [orders, searchTerm, statusFilter, dateFilter, sortBy, sortOrder]);

  const fetchOrders = async () => {
    try {
      const response = await axios.get('/api/orders');
      setOrders(response.data);
    } catch (error) {
      showAlert('Error fetching orders', 'danger');
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await axios.get('/api/products');
      setProducts(response.data);
    } catch (error) {
      showAlert('Error fetching products', 'danger');
    }
  };

  // Clear all filters
  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('');
    setDateFilter('');
    setSortBy('createdAt');
    setSortOrder('desc');
  };

  const showAlert = (message, variant) => {
    setAlert({ show: true, message, variant });
    setTimeout(() => setAlert({ show: false, message: '', variant: '' }), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const orderData = {
        ...customerData,
        items: orderItems.filter(item => item.product && item.quantity > 0)
      };

      await axios.post('/api/orders', orderData);
      showAlert('Order created successfully!', 'success');
      
      setShowModal(false);
      setOrderItems([{ product: '', quantity: 1 }]);
      setCustomerData({
        customerName: '',
        customerEmail: '',
        customerPhone: '',
        shippingAddress: {
          street: '',
          city: '',
          state: '',
          zipCode: '',
          country: ''
        }
      });
      fetchOrders();
    } catch (error) {
      showAlert(error.response?.data?.message || 'Error creating order', 'danger');
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await axios.patch(`/api/orders/${orderId}/status`, { status: newStatus });
      showAlert('Order status updated successfully!', 'success');
      fetchOrders();
    } catch (error) {
      showAlert('Error updating order status', 'danger');
    }
  };

  const addOrderItem = () => {
    setOrderItems([...orderItems, { product: '', quantity: 1 }]);
  };

  const removeOrderItem = (index) => {
    const newItems = orderItems.filter((_, i) => i !== index);
    setOrderItems(newItems);
  };

  const updateOrderItem = (index, field, value) => {
    const newItems = [...orderItems];
    newItems[index][field] = value;
    setOrderItems(newItems);
  };

  const getStatusBadge = (status) => {
    const statusColors = {
      pending: 'secondary',
      processing: 'warning',
      shipped: 'info',
      delivered: 'success',
      cancelled: 'danger'
    };
    return <Badge bg={statusColors[status] || 'secondary'}>{status}</Badge>;
  };

  const calculateTotal = () => {
    return orderItems.reduce((total, item) => {
      const product = products.find(p => p._id === item.product);
      return total + (product ? product.price * item.quantity : 0);
    }, 0);
  };

  return (
    <div>
      <Row className="mb-5 align-items-center fade-in">
        <Col>
          <h2 className="text-gradient mb-0">🛒 Orders Management</h2>
          <p className="text-muted mb-0">Manage your customer orders</p>
        </Col>
        <Col xs="auto">
          <Button 
            variant="primary" 
            onClick={() => setShowModal(true)}
            className="btn-lg"
          >
            <i className="fas fa-plus me-2"></i>Create Order
          </Button>
        </Col>
      </Row>

      {alert.show && (
        <Alert variant={alert.variant} className="mb-3">
          {alert.message}
        </Alert>
      )}

      {/* Search and Filter Section */}
      <Card className="mb-4 fade-in">
        <Card.Header className="d-flex align-items-center">
          <span className="me-2" style={{ fontSize: '1.5rem' }}>🔍</span>
          <h5 className="mb-0">Search & Filter Orders</h5>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col lg={4} md={6} className="mb-3">
              <Form.Label>Search Orders</Form.Label>
              <InputGroup className="search-input-group">
                <InputGroup.Text>
                  <i className="fas fa-search"></i>
                </InputGroup.Text>
                <Form.Control
                  type="text"
                  placeholder="Search by order #, customer name, email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </InputGroup>
            </Col>
            <Col lg={2} md={6} className="mb-3">
              <Form.Label>Status</Form.Label>
              <Form.Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">All Status</option>
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </Form.Select>
            </Col>
            <Col lg={2} md={6} className="mb-3">
              <Form.Label>Date Range</Form.Label>
              <Form.Select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              >
                <option value="">All Time</option>
                <option value="today">Today</option>
                <option value="week">Last 7 Days</option>
                <option value="month">Last 30 Days</option>
              </Form.Select>
            </Col>
            <Col lg={2} md={6} className="mb-3">
              <Form.Label>Sort By</Form.Label>
              <Form.Select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="createdAt">Date</option>
                <option value="orderNumber">Order #</option>
                <option value="customerName">Customer</option>
                <option value="totalAmount">Amount</option>
                <option value="status">Status</option>
              </Form.Select>
            </Col>
            <Col lg={2} md={6} className="mb-3">
              <Form.Label>Order</Form.Label>
              <div className="d-flex gap-2 filter-buttons">
                <Button
                  variant={sortOrder === 'asc' ? 'primary' : 'outline-primary'}
                  size="sm"
                  onClick={() => setSortOrder('asc')}
                  title="Ascending"
                >
                  <i className="fas fa-sort-up"></i>
                </Button>
                <Button
                  variant={sortOrder === 'desc' ? 'primary' : 'outline-primary'}
                  size="sm"
                  onClick={() => setSortOrder('desc')}
                  title="Descending"
                >
                  <i className="fas fa-sort-down"></i>
                </Button>
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={clearFilters}
                  title="Clear Filters"
                >
                  <i className="fas fa-times"></i>
                </Button>
              </div>
            </Col>
          </Row>
          <Row>
            <Col>
              <div className="d-flex align-items-center text-muted small">
                <span className="me-3">
                  <i className="fas fa-info-circle me-1"></i>
                  Showing {filteredOrders.length} of {orders.length} orders
                </span>
                {(searchTerm || statusFilter || dateFilter) && (
                  <Button
                    variant="link"
                    size="sm"
                    className="p-0 text-decoration-none"
                    onClick={clearFilters}
                  >
                    <i className="fas fa-times me-1"></i>Clear all filters
                  </Button>
                )}
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <Card className="slide-in">
        <Card.Header className="d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center">
            <span className="me-2" style={{ fontSize: '1.5rem' }}>📋</span>
            <h5 className="mb-0">Order History</h5>
          </div>
          <span className="badge bg-primary">{filteredOrders.length} Orders</span>
        </Card.Header>
        <Card.Body className="p-0">
          {filteredOrders.length > 0 && (
            <div className="table-responsive">
              <Table hover className="mb-0">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total Amount</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map(order => (
                <tr key={order._id}>
                  <td><code>{order.orderNumber}</code></td>
                  <td>
                    <strong>{order.customerName}</strong>
                    <br />
                    <small className="text-muted">{order.customerEmail}</small>
                  </td>
                  <td>
                    {order.items.map((item, index) => (
                      <div key={index}>
                        {item.product?.name} × {item.quantity}
                      </div>
                    ))}
                  </td>
                  <td>₹{order.totalAmount.toFixed(2)}</td>
                  <td>{getStatusBadge(order.status)}</td>
                  <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td>
                    <Form.Select
                      size="sm"
                      value={order.status}
                      onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                    >
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </Form.Select>
                  </td>
                </tr>
              ))}
            </tbody>
              </Table>
            </div>
          )}
          
          {orders.length === 0 ? (
            <div className="text-center py-5">
              <div className="display-1 opacity-25 mb-4">🛒</div>
              <h4 className="text-muted mb-3">No Orders Found</h4>
              <p className="text-muted mb-4">Create your first order to get started!</p>
              <Button 
                variant="primary" 
                onClick={() => setShowModal(true)}
                className="btn-lg"
              >
                <i className="fas fa-plus me-2"></i>Create Your First Order
              </Button>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="text-center py-5">
              <div className="display-1 opacity-25 mb-4">🔍</div>
              <h4 className="text-muted mb-3">No Orders Match Your Filters</h4>
              <p className="text-muted mb-4">Try adjusting your search criteria or clear the filters.</p>
              <Button 
                variant="outline-primary" 
                onClick={clearFilters}
              >
                <i className="fas fa-times me-2"></i>Clear All Filters
              </Button>
            </div>
          ) : null}
        </Card.Body>
      </Card>

      {/* Create Order Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Create New Order</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            {/* Customer Information */}
            <h5>Customer Information</h5>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Customer Name</Form.Label>
                  <Form.Control
                    type="text"
                    value={customerData.customerName}
                    onChange={(e) => setCustomerData({...customerData, customerName: e.target.value})}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Email</Form.Label>
                  <Form.Control
                    type="email"
                    value={customerData.customerEmail}
                    onChange={(e) => setCustomerData({...customerData, customerEmail: e.target.value})}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <Form.Group className="mb-3">
              <Form.Label>Phone</Form.Label>
              <Form.Control
                type="tel"
                value={customerData.customerPhone}
                onChange={(e) => setCustomerData({...customerData, customerPhone: e.target.value})}
                required
              />
            </Form.Group>

            {/* Shipping Address */}
            <h5>Shipping Address</h5>
            <Form.Group className="mb-3">
              <Form.Label>Street Address</Form.Label>
              <Form.Control
                type="text"
                value={customerData.shippingAddress.street}
                onChange={(e) => setCustomerData({
                  ...customerData,
                  shippingAddress: {...customerData.shippingAddress, street: e.target.value}
                })}
                required
              />
            </Form.Group>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>City</Form.Label>
                  <Form.Control
                    type="text"
                    value={customerData.shippingAddress.city}
                    onChange={(e) => setCustomerData({
                      ...customerData,
                      shippingAddress: {...customerData.shippingAddress, city: e.target.value}
                    })}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>State</Form.Label>
                  <Form.Control
                    type="text"
                    value={customerData.shippingAddress.state}
                    onChange={(e) => setCustomerData({
                      ...customerData,
                      shippingAddress: {...customerData.shippingAddress, state: e.target.value}
                    })}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group className="mb-3">
                  <Form.Label>ZIP Code</Form.Label>
                  <Form.Control
                    type="text"
                    value={customerData.shippingAddress.zipCode}
                    onChange={(e) => setCustomerData({
                      ...customerData,
                      shippingAddress: {...customerData.shippingAddress, zipCode: e.target.value}
                    })}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            {/* Order Items */}
            <h5>Order Items</h5>
            {orderItems.map((item, index) => (
              <Row key={index} className="mb-3">
                <Col md={6}>
                  <Form.Select
                    value={item.product}
                    onChange={(e) => updateOrderItem(index, 'product', e.target.value)}
                    required
                  >
                    <option value="">Select Product</option>
                    {products.map(product => (
                      <option key={product._id} value={product._id}>
                        {product.name} - ₹{product.price} (Stock: {product.stock})
                      </option>
                    ))}
                  </Form.Select>
                </Col>
                <Col md={3}>
                  <Form.Control
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => updateOrderItem(index, 'quantity', parseInt(e.target.value))}
                    required
                  />
                </Col>
                <Col md={3}>
                  <Button
                    variant="outline-danger"
                    onClick={() => removeOrderItem(index)}
                    disabled={orderItems.length === 1}
                  >
                    Remove
                  </Button>
                </Col>
              </Row>
            ))}
            
            <Button variant="outline-primary" onClick={addOrderItem} className="mb-3">
              Add Item
            </Button>
            
            <div className="text-end">
              <h5>Total: ₹{calculateTotal().toFixed(2)}</h5>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Create Order
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default Orders;