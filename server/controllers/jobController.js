const Job = require('../models/Job');

exports.getJobs = async (req, res) => {
  try {
    const { status, customer, page = 1, limit = 20, search } = req.query;
    const query = {};
    if (status)   query.status   = status;
    if (customer) query.customer = customer;
    if (search)   query.$or = [
      { jobNumber: new RegExp(search, 'i') },
      { vesselName: new RegExp(search, 'i') },
    ];
    const total = await Job.countDocuments(query);
    const jobs  = await Job.find(query)
      .populate('customer', 'name company')
      .populate('assignedTo', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    res.json({ success: true, data: jobs, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('customer')
      .populate('assignedTo', 'name email')
      .populate('lines.service', 'name category');
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    res.json({ success: true, data: job });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.createJob = async (req, res) => {
  try {
    const job = await Job.create({ ...req.body, assignedTo: req.user._id });
    res.status(201).json({ success: true, data: job });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.updateJob = async (req, res) => {
  try {
    if (req.body.status === 'completed') req.body.completedAt = new Date();
    const job = new Job({ ...req.body, _id: req.params.id });
    job.isNew = false;
    await job.save();
    const updated = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ success: true, data: updated });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.deleteJob = async (req, res) => {
  try {
    await Job.findByIdAndUpdate(req.params.id, { status: 'cancelled' });
    res.json({ success: true, message: 'Job cancelled' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};