import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Table, Alert, Button } from 'react-bootstrap';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import axios from 'axios';
import LoadingSpinner from './LoadingSpinner';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const Dashboard = () => {
  const [stats, setStats] = useState({});
  const [topProducts, setTopProducts] = useState([]);
  const [salesData, setSalesData] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, topProductsRes, salesRes, lowStockRes] = await Promise.all([
        axios.get('/api/dashboard/stats'),
        axios.get('/api/dashboard/top-products'),
        axios.get('/api/dashboard/sales-analytics?period=30'),
        axios.get('/api/dashboard/low-stock')
      ]);

      setStats(statsRes.data);
      setTopProducts(topProductsRes.data);
      setSalesData(salesRes.data);
      setLowStockProducts(lowStockRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setLoading(false);
    }
  };

  const salesChartData = {
    labels: salesData.map(item => new Date(item.date).toLocaleDateString()),
    datasets: [
      {
        label: 'Revenue (₹)',
        data: salesData.map(item => item.revenue),
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        tension: 0.1
      }
    ]
  };

  const topProductsChartData = {
    labels: topProducts.slice(0, 5).map(product => product.name),
    datasets: [
      {
        label: 'Units Sold',
        data: topProducts.slice(0, 5).map(product => product.totalSold),
        backgroundColor: [
          'rgba(255, 99, 132, 0.8)',
          'rgba(54, 162, 235, 0.8)',
          'rgba(255, 205, 86, 0.8)',
          'rgba(75, 192, 192, 0.8)',
          'rgba(153, 102, 255, 0.8)'
        ]
      }
    ]
  };

  if (loading) {
    return <LoadingSpinner message="Loading your dashboard..." />;
  }

  return (
    <div>
      <Row className="mb-4">
        <Col>
          <h2>📊 Dashboard</h2>
        </Col>
        <Col xs="auto">
          <Button 
            variant="info" 
            onClick={async () => {
              try {
                await axios.post('/api/notifications/send-product-updates');
                alert('Product update emails sent successfully!');
              } catch (error) {
                alert('Error sending emails: ' + (error.response?.data?.message || error.message));
              }
            }}
          >
            📧 Send Product Updates
          </Button>
        </Col>
      </Row>
      
      {/* Stats Cards */}
      <Row className="mb-5 fade-in">
        <Col lg={3} md={6} className="mb-4">
          <Card className="stats-card products h-100">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <Card.Title className="mb-2">📦 Total Products</Card.Title>
                  <h3>{stats.totalProducts}</h3>
                </div>
                <div className="display-4 opacity-50">📦</div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={3} md={6} className="mb-4">
          <Card className="stats-card orders h-100">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <Card.Title className="mb-2">🛒 Total Orders</Card.Title>
                  <h3>{stats.totalOrders}</h3>
                </div>
                <div className="display-4 opacity-50">🛒</div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={3} md={6} className="mb-4">
          <Card className="stats-card alerts h-100">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <Card.Title className="mb-2">⚠️ Low Stock Items</Card.Title>
                  <h3>{stats.lowStockProducts}</h3>
                </div>
                <div className="display-4 opacity-50">⚠️</div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={3} md={6} className="mb-4">
          <Card className="stats-card revenue h-100">
            <Card.Body>
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <Card.Title className="mb-2">💰 Total Revenue</Card.Title>
                  <h3>₹{stats.totalRevenue?.toFixed(2)}</h3>
                </div>
                <div className="display-4 opacity-50">💰</div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Low Stock Alert */}
      {lowStockProducts.length > 0 && (
        <Alert variant="warning" className="mb-5 slide-in">
          <div className="d-flex align-items-center">
            <div className="me-3" style={{ fontSize: '2rem' }}>⚠️</div>
            <div>
              <Alert.Heading className="mb-2">Low Stock Alert!</Alert.Heading>
              <p className="mb-0">You have <strong>{lowStockProducts.length}</strong> products with low stock levels that need immediate attention.</p>
            </div>
          </div>
        </Alert>
      )}

      {/* Charts */}
      <Row className="mb-5 fade-in">
        <Col lg={8} className="mb-4">
          <Card className="h-100">
            <Card.Header className="d-flex align-items-center">
              <span className="me-2" style={{ fontSize: '1.5rem' }}>📈</span>
              <h5 className="mb-0">Sales Trend (Last 30 Days)</h5>
            </Card.Header>
            <Card.Body className="chart-container">
              {salesData.length > 0 ? (
                <Line 
                  data={salesChartData} 
                  options={{ 
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: 'top',
                      },
                      title: {
                        display: true,
                        text: 'Revenue Trend Analysis'
                      }
                    }
                  }} 
                  height={300}
                />
              ) : (
                <div className="text-center py-5">
                  <div className="display-1 opacity-25 mb-3">📊</div>
                  <p className="text-muted">No sales data available</p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
        <Col lg={4} className="mb-4">
          <Card className="h-100">
            <Card.Header className="d-flex align-items-center">
              <span className="me-2" style={{ fontSize: '1.5rem' }}>🏆</span>
              <h5 className="mb-0">Top 5 Products</h5>
            </Card.Header>
            <Card.Body className="chart-container">
              {topProducts.length > 0 ? (
                <Bar 
                  data={topProductsChartData} 
                  options={{ 
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        display: false
                      }
                    }
                  }}
                  height={300}
                />
              ) : (
                <div className="text-center py-5">
                  <div className="display-1 opacity-25 mb-3">📦</div>
                  <p className="text-muted">No product data available</p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Recent Orders and Low Stock */}
      <Row className="slide-in">
        <Col lg={6} className="mb-4">
          <Card className="h-100">
            <Card.Header className="d-flex align-items-center">
              <span className="me-2" style={{ fontSize: '1.5rem' }}>🕒</span>
              <h5 className="mb-0">Recent Orders</h5>
            </Card.Header>
            <Card.Body>
              {stats.recentOrders && stats.recentOrders.length > 0 ? (
                <div className="table-responsive">
                  <Table hover className="mb-0">
                    <thead>
                      <tr>
                        <th>Order #</th>
                        <th>Customer</th>
                        <th>Amount</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recentOrders.map(order => (
                        <tr key={order._id}>
                          <td>
                            <code className="text-primary">{order.orderNumber}</code>
                          </td>
                          <td>
                            <div className="fw-bold">{order.customerName}</div>
                          </td>
                          <td>
                            <span className="fw-bold text-success">₹{order.totalAmount.toFixed(2)}</span>
                          </td>
                          <td>
                            <span className={`badge bg-${
                              order.status === 'delivered' ? 'success' :
                              order.status === 'shipped' ? 'info' :
                              order.status === 'processing' ? 'warning' : 'secondary'
                            }`}>
                              {order.status.toUpperCase()}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-5">
                  <div className="display-1 opacity-25 mb-3">📋</div>
                  <p className="text-muted">No recent orders</p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
        <Col lg={6} className="mb-4">
          <Card className="h-100">
            <Card.Header className="d-flex align-items-center">
              <span className="me-2" style={{ fontSize: '1.5rem' }}>⚠️</span>
              <h5 className="mb-0">Low Stock Products</h5>
            </Card.Header>
            <Card.Body>
              {lowStockProducts.length > 0 ? (
                <div className="table-responsive">
                  <Table hover className="mb-0">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Stock</th>
                        <th>Threshold</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lowStockProducts.slice(0, 5).map(product => (
                        <tr key={product._id}>
                          <td>
                            <div className="fw-bold">{product.name}</div>
                            <small className="text-muted">{product.category}</small>
                          </td>
                          <td>
                            <span className="badge bg-danger">{product.stock}</span>
                          </td>
                          <td>
                            <span className="text-muted">{product.lowStockThreshold}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-5">
                  <div className="display-1 opacity-25 mb-3">✅</div>
                  <p className="text-success fw-bold">All products have sufficient stock! 🎉</p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;