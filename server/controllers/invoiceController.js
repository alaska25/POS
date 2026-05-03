const Invoice = require('../models/Invoice');
const Job     = require('../models/Job');
const Payment = require('../models/Payment');

exports.getInvoices = async (req, res) => {
  try {
    const { status, customer, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status)   query.status   = status;
    if (customer) query.customer = customer;
    const total    = await Invoice.countDocuments(query);
    const invoices = await Invoice.find(query)
      .populate('customer', 'name company')
      .populate('job', 'jobNumber vesselName')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    res.json({ success: true, data: invoices, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('customer')
      .populate({ path: 'job', populate: { path: 'lines.service' } });
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
    const payments = await Payment.find({ invoice: invoice._id });
    res.json({ success: true, data: invoice, payments });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.createInvoice = async (req, res) => {
  try {
    const job = await Job.findById(req.body.job).populate('customer');
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    const invoice = await Invoice.create({
      job:        job._id,
      customer:   job.customer._id,
      subtotal:   job.subtotal,
      taxTotal:   job.taxTotal,
      grandTotal: job.grandTotal,
      dueDate:    req.body.dueDate,
      notes:      req.body.notes,
      termsAndConditions: req.body.termsAndConditions,
      createdBy:  req.user._id,
    });
    res.status(201).json({ success: true, data: invoice });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.updateInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
    res.json({ success: true, data: invoice });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.deleteInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });

    // Optional: Only allow deleting "draft" or "cancelled" invoices
    if (invoice.status === 'paid') {
      return res.status(400).json({ success: false, message: 'Cannot delete a paid invoice' });
    }

    await invoice.deleteOne();
    res.json({ success: true, message: 'Invoice deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
