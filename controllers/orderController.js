const Order = require('../models/Order');
const { getIsConnected } = require('../config/db');
const { mockOrders } = require('../data/mockData');

// Generate unique tracking number e.g. FC-982143
const generateTrackingNumber = () => {
  return 'FC-' + Math.floor(100000 + Math.random() * 900000);
};

// @desc    Create new order
// @route   POST /api/orders
// @access  Public (Guest or Logged in user)
const createOrder = async (req, res) => {
  try {
    const {
      customer,
      items,
      shippingAddress,
      paymentMethod,
      subtotal,
      tax,
      shippingFee,
      discount,
      total
    } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'No order items specified' });
    }

    if (!customer || !customer.fullName || !customer.email || !customer.phone) {
      return res.status(400).json({ success: false, message: 'Customer details are required' });
    }

    if (!shippingAddress || !shippingAddress.address || !shippingAddress.city || !shippingAddress.postalCode) {
      return res.status(400).json({ success: false, message: 'Complete shipping address is required' });
    }

    const trackingNumber = generateTrackingNumber();

    const orderData = {
      user: req.user ? req.user._id : null,
      customer,
      items,
      shippingAddress,
      paymentMethod: paymentMethod || 'card',
      paymentStatus: paymentMethod === 'cod' ? 'Pending' : 'Completed',
      subtotal: Number(subtotal),
      tax: Number(tax || 0),
      shippingFee: Number(shippingFee || 0),
      discount: Number(discount || 0),
      total: Number(total),
      status: 'Placed',
      trackingNumber,
      createdAt: new Date()
    };

    if (getIsConnected()) {
      const order = await Order.create(orderData);
      return res.status(201).json({
        success: true,
        message: 'Order placed successfully',
        order
      });
    } else {
      const order = {
        _id: 'ord-' + Date.now(),
        ...orderData
      };
      mockOrders.unshift(order);
      return res.status(201).json({
        success: true,
        message: 'Order placed successfully (local store)',
        order
      });
    }
  } catch (error) {
    console.error('createOrder error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Public
const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    if (getIsConnected()) {
      const order = await Order.findById(id).populate('user', 'name email');
      if (!order) {
        return res.status(404).json({ success: false, message: 'Order not found' });
      }
      return res.json({ success: true, order });
    } else {
      const order = mockOrders.find(o => o._id === id || o.trackingNumber === id);
      if (!order) {
        return res.status(404).json({ success: false, message: 'Order not found' });
      }
      return res.json({ success: true, order });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/my-orders
// @access  Private
const getMyOrders = async (req, res) => {
  try {
    if (getIsConnected()) {
      const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
      return res.json({ success: true, count: orders.length, orders });
    } else {
      const orders = mockOrders.filter(
        o => o.user === req.user._id || (o.customer && o.customer.email === req.user.email)
      );
      return res.json({ success: true, count: orders.length, orders });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createOrder,
  getOrderById,
  getMyOrders
};
