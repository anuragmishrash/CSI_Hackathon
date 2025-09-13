import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Alert, Badge, Row, Col, Card, InputGroup } from 'react-bootstrap';
import axios from 'axios';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    lowStockThreshold: '',
    category: '',
    sku: ''
  });
  const [alert, setAlert] = useState({ show: false, message: '', variant: '' });

  // Search and Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [stockFilter, setStockFilter] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');

  useEffect(() => {
    fetchProducts();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Filter and search products whenever products or filters change
  useEffect(() => {
    let filtered = [...products];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply category filter
    if (categoryFilter) {
      filtered = filtered.filter(product => product.category === categoryFilter);
    }

    // Apply stock filter
    if (stockFilter === 'low') {
      filtered = filtered.filter(product => product.stock <= product.lowStockThreshold);
    } else if (stockFilter === 'out') {
      filtered = filtered.filter(product => product.stock === 0);
    } else if (stockFilter === 'in') {
      filtered = filtered.filter(product => product.stock > product.lowStockThreshold);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];

      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredProducts(filtered);
  }, [products, searchTerm, categoryFilter, stockFilter, sortBy, sortOrder]);

  const fetchProducts = async () => {
    try {
      const response = await axios.get('/api/products');
      setProducts(response.data);
    } catch (error) {
      showAlert('Error fetching products', 'danger');
    }
  };

  // Get unique categories for filter dropdown
  const getUniqueCategories = () => {
    const categories = [...new Set(products.map(product => product.category))];
    return categories.sort();
  };

  // Clear all filters
  const clearFilters = () => {
    setSearchTerm('');
    setCategoryFilter('');
    setStockFilter('');
    setSortBy('name');
    setSortOrder('asc');
  };

  const showAlert = (message, variant) => {
    setAlert({ show: true, message, variant });
    setTimeout(() => setAlert({ show: false, message: '', variant: '' }), 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await axios.put(`/api/products/${editingProduct._id}`, formData);
        showAlert('Product updated successfully!', 'success');
      } else {
        await axios.post('/api/products', formData);
        showAlert('Product created successfully!', 'success');
      }

      setShowModal(false);
      setEditingProduct(null);
      setFormData({
        name: '',
        description: '',
        price: '',
        stock: '',
        lowStockThreshold: '',
        category: '',
        sku: ''
      });
      fetchProducts();
    } catch (error) {
      showAlert(error.response?.data?.message || 'Error saving product', 'danger');
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price,
      stock: product.stock,
      lowStockThreshold: product.lowStockThreshold,
      category: product.category,
      sku: product.sku
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await axios.delete(`/api/products/${id}`);
        showAlert('Product deleted successfully!', 'success');
        fetchProducts();
      } catch (error) {
        showAlert('Error deleting product', 'danger');
      }
    }
  };

  const updateStock = async (id, newStock) => {
    try {
      await axios.patch(`/api/products/${id}/stock`, { stock: newStock });
      showAlert('Stock updated successfully!', 'success');
      fetchProducts();
    } catch (error) {
      showAlert('Error updating stock', 'danger');
    }
  };

  const getStockBadge = (product) => {
    if (product.stock === 0) {
      return <Badge bg="danger">Out of Stock</Badge>;
    } else if (product.stock <= product.lowStockThreshold) {
      return <Badge bg="warning">Low Stock</Badge>;
    } else {
      return <Badge bg="success">In Stock</Badge>;
    }
  };

  return (
    <div>
      <Row className="mb-5 align-items-center fade-in">
        <Col>
          <h2 className="text-gradient mb-0">📦 Products Management</h2>
          <p className="text-muted mb-0">Manage your inventory with ease</p>
        </Col>
        <Col xs="auto">
          <Button
            variant="primary"
            onClick={() => setShowModal(true)}
            className="btn-lg"
          >
            <i className="fas fa-plus me-2"></i>Add Product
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
          <h5 className="mb-0">Search & Filter Products</h5>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col lg={4} md={6} className="mb-3">
              <Form.Label>Search Products</Form.Label>
              <InputGroup className="search-input-group">
                <InputGroup.Text>
                  <i className="fas fa-search"></i>
                </InputGroup.Text>
                <Form.Control
                  type="text"
                  placeholder="Search by name, description, SKU..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </InputGroup>
            </Col>
            <Col lg={2} md={6} className="mb-3">
              <Form.Label>Category</Form.Label>
              <Form.Select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="">All Categories</option>
                {getUniqueCategories().map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </Form.Select>
            </Col>
            <Col lg={2} md={6} className="mb-3">
              <Form.Label>Stock Status</Form.Label>
              <Form.Select
                value={stockFilter}
                onChange={(e) => setStockFilter(e.target.value)}
              >
                <option value="">All Stock</option>
                <option value="in">In Stock</option>
                <option value="low">Low Stock</option>
                <option value="out">Out of Stock</option>
              </Form.Select>
            </Col>
            <Col lg={2} md={6} className="mb-3">
              <Form.Label>Sort By</Form.Label>
              <Form.Select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="name">Name</option>
                <option value="price">Price</option>
                <option value="stock">Stock</option>
                <option value="totalSold">Sales</option>
                <option value="createdAt">Date Added</option>
              </Form.Select>
            </Col>
            <Col lg={2} md={6} className="mb-3">
              <Form.Label>Order</Form.Label>
              <div className="d-flex gap-2">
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
                  Showing {filteredProducts.length} of {products.length} products
                </span>
                {(searchTerm || categoryFilter || stockFilter) && (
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
            <h5 className="mb-0">Product Inventory</h5>
          </div>
          <span className="badge bg-primary">{filteredProducts.length} Products</span>
        </Card.Header>
        <Card.Body className="p-0">
          {filteredProducts.length > 0 ? (
            <div className="table-responsive">
              <Table hover className="mb-0">
                <thead>
                  <tr>
                    <th>Product Details</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Status</th>
                    <th>Sales</th>
                    <th className="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map(product => (
                    <tr key={product._id}>
                      <td>
                        <div>
                          <div className="fw-bold text-primary">{product.name}</div>
                          <small className="text-muted d-block">{product.description}</small>
                          <code className="small">{product.sku}</code>
                        </div>
                      </td>
                      <td>
                        <span className="badge bg-light text-dark">{product.category}</span>
                      </td>
                      <td>
                        <span className="fw-bold text-success">₹{product.price.toFixed(2)}</span>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <span className="me-2 fw-bold">{product.stock}</span>
                          <Button
                            size="sm"
                            variant="outline-info"
                            onClick={() => {
                              const newStock = prompt('Enter new stock quantity:', product.stock);
                              if (newStock !== null && !isNaN(newStock)) {
                                updateStock(product._id, parseInt(newStock));
                              }
                            }}
                            title="Update Stock"
                          >
                            ✏️
                          </Button>
                        </div>
                      </td>
                      <td>{getStockBadge(product)}</td>
                      <td>
                        <span className="badge bg-info">{product.totalSold} sold</span>
                      </td>
                      <td>
                        <div className="d-flex gap-2 justify-content-center">
                          <Button
                            size="sm"
                            variant="outline-primary"
                            onClick={() => handleEdit(product)}
                            title="Edit Product"
                          >
                            <i className="fas fa-edit"></i>
                          </Button>
                          <Button
                            size="sm"
                            variant="outline-danger"
                            onClick={() => handleDelete(product._id)}
                            title="Delete Product"
                          >
                            <i className="fas fa-trash"></i>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-5">
              <div className="display-1 opacity-25 mb-4">📦</div>
              <h4 className="text-muted mb-3">No Products Found</h4>
              <p className="text-muted mb-4">Add your first product to get started with inventory management!</p>
              <Button
                variant="primary"
                onClick={() => setShowModal(true)}
                className="btn-lg"
              >
                <i className="fas fa-plus me-2"></i>Add Your First Product
              </Button>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Add/Edit Product Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editingProduct ? 'Edit Product' : 'Add New Product'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Product Name</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>SKU</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
              />
            </Form.Group>

            <Row>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Price (₹)</Form.Label>
                  <Form.Control
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Stock Quantity</Form.Label>
                  <Form.Control
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Low Stock Threshold</Form.Label>
                  <Form.Control
                    type="number"
                    value={formData.lowStockThreshold}
                    onChange={(e) => setFormData({ ...formData, lowStockThreshold: e.target.value })}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Category</Form.Label>
              <Form.Control
                type="text"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              {editingProduct ? 'Update Product' : 'Add Product'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default Products;