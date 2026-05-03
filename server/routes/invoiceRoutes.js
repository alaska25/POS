const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/invoiceController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect); // All routes need login

router.route('/')
  .get(ctrl.getInvoices)
  .post(ctrl.createInvoice);
  
// Allow admins and managers to edit, but ONLY admins to delete
router.route('/:id')
  .get(protect, ctrl.getInvoice)
  .put(protect, authorize('admin', 'manager'), ctrl.updateInvoice)
  .delete(protect, authorize('admin'), ctrl.deleteInvoice); // 🔒 ADMIN ONLY


module.exports = router;
