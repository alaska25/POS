const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/invoiceController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.route('/').get(ctrl.getInvoices).post(ctrl.createInvoice);
router.route('/:id').get(ctrl.getInvoice).put(ctrl.updateInvoice);
module.exports = router;