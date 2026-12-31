const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true
  },
  slug: {
    type: String,
    lowercase: true,
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Description is required']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: 0
  },
  originalPrice: {
    type: Number,
    min: 0,
    default: 0
  },
  category: {
    type: String,
    required: true,
    enum: ['sofa', 'chair', 'table', 'bed', 'storage', 'lighting', 'decor']
  },
  room: {
    type: String,
    enum: ['Living Room', 'Bedroom', 'Dining Room', 'Home Office', 'Outdoor'],
    default: 'Living Room'
  },
  material: {
    type: String,
    default: 'Solid Oak & Premium Fabric'
  },
  dimensions: {
    type: String,
    default: '84"W x 38"D x 34"H'
  },
  colors: [{
    name: String,
    hex: String
  }],
  images: [{
    type: String,
    required: true
  }],
  stock: {
    type: Number,
    required: true,
    default: 10
  },
  rating: {
    type: Number,
    default: 4.8,
    min: 1,
    max: 5
  },
  reviewsCount: {
    type: Number,
    default: 24
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  isNewArrival: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

module.exports = mongoose.models.Product || mongoose.model('Product', productSchema);
