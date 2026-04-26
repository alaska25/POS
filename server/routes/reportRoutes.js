const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/reportController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/dashboard', ctrl.getDashboard);
router.get('/revenue',   ctrl.getRevenueReport);
module.exports = router;