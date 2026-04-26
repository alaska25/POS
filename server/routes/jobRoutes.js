const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/jobController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.route('/').get(ctrl.getJobs).post(ctrl.createJob);
router.route('/:id').get(ctrl.getJob).put(ctrl.updateJob).delete(ctrl.deleteJob);
module.exports = router;