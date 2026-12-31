const Contact = require('../models/Contact');
const { getIsConnected } = require('../config/db');
const { mockContacts } = require('../data/mockData');

// @desc    Submit a contact message
// @route   POST /api/contact
// @access  Public
const submitContact = async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: name, email, subject, message'
      });
    }

    if (getIsConnected()) {
      const contact = await Contact.create({
        name,
        email,
        phone: phone || '',
        subject,
        message
      });
      return res.status(201).json({
        success: true,
        message: 'Thank you! Your message has been received. Our design concierge will reach out within 24 hours.',
        contact
      });
    } else {
      const contact = {
        _id: 'msg-' + Date.now(),
        name,
        email,
        phone: phone || '',
        subject,
        message,
        createdAt: new Date()
      };
      mockContacts.unshift(contact);
      return res.status(201).json({
        success: true,
        message: 'Thank you! Your message has been received. Our design concierge will reach out within 24 hours.',
        contact
      });
    }
  } catch (error) {
    console.error('submitContact error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { submitContact };
