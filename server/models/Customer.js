const mongoose = require('mongoose');

const CustomerSchema = new mongoose.Schema({
  name:    { type: String, required: true, trim: true },
  email:   { type: String, trim: true, lowercase: true },
  phone:   { type: String, trim: true },
  company: { type: String, trim: true },
  address: {
    street:  String,
    city:    String,
    state:   String,
    zip:     String,
    country: { type: String, default: 'Japan' },
  },
  taxId:    { type: String, trim: true },
  notes:    { type: String },
  isActive: { type: Boolean, default: true },
  // Vessel info
  vessels: [{
    name:        String,
    imoNumber:   String,
    vesselType:  String,
    grossTonnage: Number,
    flag:        String,
  }],
}, { timestamps: true });

CustomerSchema.virtual('totalJobs', {
  ref: 'Job', localField: '_id', foreignField: 'customer', count: true,
});

module.exports = mongoose.model('Customer', CustomerSchema);