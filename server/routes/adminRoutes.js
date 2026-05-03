const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// All routes below are admin-only
router.use(protect, authorize('admin'));

// Dashboard
router.get('/dashboard', ctrl.getDashboard);

// User management
router.get('/users',                    ctrl.getAllUsers);
router.put('/users/:id/role',           ctrl.changeUserRole);
router.put('/users/:id/status',         ctrl.toggleUserStatus);
router.put('/users/:id/reset-password', ctrl.forceResetPassword);
router.delete('/users/:id',             ctrl.hardDeleteUser);

// Reports
router.get('/reports/revenue', ctrl.getRevenueReport);

module.exports = router;