const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/serviceController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.route('/').get(ctrl.getServices).post(authorize('admin','supervisor'), ctrl.createService);
router.route('/:id').get(ctrl.getService).put(authorize('admin','supervisor'), ctrl.updateService).delete(authorize('admin'), ctrl.deleteService);
module.exports = router;