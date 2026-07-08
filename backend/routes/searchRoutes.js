const express = require('express');
const router = express.Router();
const { globalSearch } = require('../controllers/searchController');
const { protect } = require('../middleware/auth');

router.route('/global').get(protect, globalSearch);

module.exports = router;
