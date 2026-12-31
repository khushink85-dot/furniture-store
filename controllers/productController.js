const Product = require('../models/Product');
const { getIsConnected } = require('../config/db');
const { mockProducts } = require('../data/mockData');

// @desc    Get all products with search, filter, and sorting
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
  try {
    const { category, room, q, minPrice, maxPrice, sort, featured, limit } = req.query;

    if (getIsConnected()) {
      let query = {};

      if (category && category !== 'all') {
        query.category = category.toLowerCase();
      }

      if (room && room !== 'all') {
        query.room = new RegExp(room, 'i');
      }

      if (featured === 'true') {
        query.isFeatured = true;
      }

      if (minPrice || maxPrice) {
        query.price = {};
        if (minPrice) query.price.$gte = Number(minPrice);
        if (maxPrice) query.price.$lte = Number(maxPrice);
      }

      if (q) {
        query.$or = [
          { name: { $regex: q, $options: 'i' } },
          { description: { $regex: q, $options: 'i' } },
          { material: { $regex: q, $options: 'i' } }
        ];
      }

      let sortOption = { createdAt: -1 };
      if (sort === 'price_asc') sortOption = { price: 1 };
      if (sort === 'price_desc') sortOption = { price: -1 };
      if (sort === 'rating') sortOption = { rating: -1 };

      let productQuery = Product.find(query).sort(sortOption);
      if (limit) {
        productQuery = productQuery.limit(Number(limit));
      }

      const products = await productQuery;
      return res.json({
        success: true,
        count: products.length,
        products
      });
    } else {
      // In-memory filter
      let filtered = [...mockProducts];

      if (category && category !== 'all') {
        filtered = filtered.filter(p => p.category.toLowerCase() === category.toLowerCase());
      }

      if (room && room !== 'all') {
        filtered = filtered.filter(p => p.room.toLowerCase().includes(room.toLowerCase()));
      }

      if (featured === 'true') {
        filtered = filtered.filter(p => p.isFeatured === true);
      }

      if (minPrice) {
        filtered = filtered.filter(p => p.price >= Number(minPrice));
      }

      if (maxPrice) {
        filtered = filtered.filter(p => p.price <= Number(maxPrice));
      }

      if (q) {
        const queryTerm = q.toLowerCase();
        filtered = filtered.filter(p =>
          p.name.toLowerCase().includes(queryTerm) ||
          p.description.toLowerCase().includes(queryTerm) ||
          (p.material && p.material.toLowerCase().includes(queryTerm))
        );
      }

      if (sort === 'price_asc') {
        filtered.sort((a, b) => a.price - b.price);
      } else if (sort === 'price_desc') {
        filtered.sort((a, b) => b.price - a.price);
      } else if (sort === 'rating') {
        filtered.sort((a, b) => b.rating - a.rating);
      } else {
        // default newest / keep default
      }

      if (limit) {
        filtered = filtered.slice(0, Number(limit));
      }

      return res.json({
        success: true,
        count: filtered.length,
        products: filtered
      });
    }
  } catch (error) {
    console.error('getProducts error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single product by ID or slug
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    if (getIsConnected()) {
      let product;
      if (id.match(/^[0-9a-fA-F]{24}$/)) {
        product = await Product.findById(id);
      } else {
        product = await Product.findOne({ slug: id });
      }

      if (!product) {
        return res.status(404).json({ success: false, message: 'Product not found' });
      }
      return res.json({ success: true, product });
    } else {
      const product = mockProducts.find(p => p._id === id || p.slug === id);
      if (!product) {
        return res.status(404).json({ success: false, message: 'Product not found' });
      }
      return res.json({ success: true, product });
    }
  } catch (error) {
    console.error('getProductById error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
const createProduct = async (req, res) => {
  try {
    const newProdData = {
      ...req.body,
      slug: req.body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    };

    if (getIsConnected()) {
      const product = await Product.create(newProdData);
      return res.status(201).json({ success: true, product });
    } else {
      const product = {
        _id: 'prod-' + Date.now(),
        rating: 5.0,
        reviewsCount: 1,
        ...newProdData
      };
      mockProducts.unshift(product);
      return res.status(201).json({ success: true, product });
    }
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    if (getIsConnected()) {
      await Product.findByIdAndDelete(id);
      return res.json({ success: true, message: 'Product deleted successfully' });
    } else {
      const index = mockProducts.findIndex(p => p._id === id);
      if (index !== -1) {
        mockProducts.splice(index, 1);
        return res.json({ success: true, message: 'Product deleted from local store' });
      }
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  deleteProduct
};
