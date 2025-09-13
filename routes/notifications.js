const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const { notifyUsersOfProductUpdates } = require('../services/productUpdateService');

// Manually trigger product update notifications (admin only)
router.post('/send-product-updates', auth, authorize('admin'), async (req, res) => {
  try {
    await notifyUsersOfProductUpdates();
    res.json({ 
      message: 'Product update notifications sent successfully',
      success: true 
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error sending product update notifications',
      error: error.message,
      success: false 
    });
  }
});

module.exports = router;