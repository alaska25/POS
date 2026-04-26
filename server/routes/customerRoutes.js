const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/customerController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.route('/').get(ctrl.getCustomers).post(ctrl.createCustomer);
router.route('/:id').get(ctrl.getCustomer).put(ctrl.updateCustomer).delete(ctrl.deleteCustomer);
module.exports = router;