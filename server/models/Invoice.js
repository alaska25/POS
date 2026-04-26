const mongoose = require('mongoose');

const InvoiceSchema = new mongoose.Schema({
  invoiceNumber: { type: String, unique: true },
  job:           { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  customer:      { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  status: {
    type: String,
    enum: ['draft', 'sent', 'paid', 'partial', 'overdue', 'cancelled'],
    default: 'draft',
  },
  issueDate:   { type: Date, default: Date.now },
  dueDate:     { type: Date, required: true },
  subtotal:    { type: Number, required: true },
  taxTotal:    { type: Number, required: true },
  grandTotal:  { type: Number, required: true },
  amountPaid:  { type: Number, default: 0 },
  balance:     { type: Number },
  notes:       { type: String },
  termsAndConditions: { type: String },
  createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

InvoiceSchema.pre('save', async function (next) {
  if (!this.invoiceNumber) {
    const count = await mongoose.model('Invoice').countDocuments();
    this.invoiceNumber = `INV-${new Date().getFullYear()}-${String(count + 1).padStart(5, '0')}`;
  }
  this.balance = parseFloat((this.grandTotal - this.amountPaid).toFixed(2));
  next();
});

module.exports = mongoose.model('Invoice', InvoiceSchema);