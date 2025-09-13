import React, { useState, useEffect } from 'react';
import { Alert, Card, Button, Badge, Row, Col } from 'react-bootstrap';
import axios from 'axios';

const Alerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      const response = await axios.get('/api/alerts');
      setAlerts(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching alerts:', error);
      setLoading(false);
    }
  };

  const markAsRead = async (alertId) => {
    try {
      await axios.patch(`/api/alerts/${alertId}/read`);
      fetchAlerts();
    } catch (error) {
      console.error('Error marking alert as read:', error);
    }
  };

  const deleteAlert = async (alertId) => {
    try {
      await axios.delete(`/api/alerts/${alertId}`);
      fetchAlerts();
    } catch (error) {
      console.error('Error deleting alert:', error);
    }
  };

  const getAlertVariant = (type) => {
    switch (type) {
      case 'out_of_stock':
        return 'danger';
      case 'low_stock':
        return 'warning';
      case 'predicted_stockout':
        return 'info';
      default:
        return 'secondary';
    }
  };

  const getAlertIcon = (type) => {
    switch (type) {
      case 'out_of_stock':
        return '🔴';
      case 'low_stock':
        return '⚠️';
      case 'predicted_stockout':
        return '📊';
      default:
        return '🔔';
    }
  };

  const getAlertTitle = (type) => {
    switch (type) {
      case 'out_of_stock':
        return 'Out of Stock';
      case 'low_stock':
        return 'Low Stock';
      case 'predicted_stockout':
        return 'AI Prediction';
      default:
        return 'Alert';
    }
  };

  if (loading) {
    return <div className="text-center mt-5">Loading alerts...</div>;
  }

  return (
    <div>
      <Row className="mb-4">
        <Col>
          <h2>🔔 Alerts & Notifications</h2>
          <p className="text-muted">
            Stay informed about your inventory status with real-time alerts and AI predictions.
          </p>
        </Col>
      </Row>

      {alerts.length === 0 ? (
        <Card>
          <Card.Body className="text-center py-5">
            <h4>🎉 No Alerts!</h4>
            <p className="text-muted">
              All your products have sufficient stock levels. Great job managing your inventory!
            </p>
          </Card.Body>
        </Card>
      ) : (
        <div>
          {alerts.map(alert => (
            <Alert
              key={alert._id}
              variant={getAlertVariant(alert.type)}
              className={`mb-3 ${alert.isRead ? 'opacity-75' : ''}`}
            >
              <div className="d-flex justify-content-between align-items-start">
                <div className="flex-grow-1">
                  <div className="d-flex align-items-center mb-2">
                    <span className="me-2" style={{ fontSize: '1.2em' }}>
                      {getAlertIcon(alert.type)}
                    </span>
                    <strong>{getAlertTitle(alert.type)}</strong>
                    {alert.emailSent && (
                      <Badge bg="success" className="ms-2">
                        📧 Email Sent
                      </Badge>
                    )}
                    {!alert.isRead && (
                      <Badge bg="primary" className="ms-2">
                        New
                      </Badge>
                    )}
                  </div>
                  
                  <p className="mb-2">{alert.message}</p>
                  
                  {alert.product && (
                    <div className="small text-muted">
                      <strong>Product:</strong> {alert.product.name} (SKU: {alert.product.sku})
                      <br />
                      <strong>Current Stock:</strong> {alert.product.stock}
                      <br />
                      <strong>Created:</strong> {new Date(alert.createdAt).toLocaleString()}
                    </div>
                  )}
                </div>
                
                <div className="ms-3">
                  {!alert.isRead && (
                    <Button
                      size="sm"
                      variant="outline-primary"
                      className="me-2"
                      onClick={() => markAsRead(alert._id)}
                    >
                      Mark as Read
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline-danger"
                    onClick={() => deleteAlert(alert._id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </Alert>
          ))}
        </div>
      )}

      {/* Alert Types Information */}
      <Card className="mt-4">
        <Card.Header>
          <h5>📋 Alert Types</h5>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={4}>
              <div className="mb-3">
                <h6>🔴 Out of Stock</h6>
                <p className="small text-muted">
                  Triggered when a product's stock reaches zero. Immediate action required.
                </p>
              </div>
            </Col>
            <Col md={4}>
              <div className="mb-3">
                <h6>⚠️ Low Stock</h6>
                <p className="small text-muted">
                  Triggered when stock falls below the defined threshold. Time to reorder.
                </p>
              </div>
            </Col>
            <Col md={4}>
              <div className="mb-3">
                <h6>📊 AI Prediction</h6>
                <p className="small text-muted">
                  AI analyzes sales trends to predict potential stockouts before they happen.
                </p>
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>
    </div>
  );
};

export default Alerts;