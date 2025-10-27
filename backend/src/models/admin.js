const mongoose = require('mongoose');

const AdminSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, default: 'admin', required: true },
  // Admin also has these fields
  semester: { type: String, required: true },
  section: { type: String, required: true },
  year: { type: Number, required: true },
  dept: { type: String, required: true },
  // Admin-specific fields (optional, for admin identification)
  adminId: { type: String, unique: true, sparse: true },
  designation: { type: String }, // e.g., "Professor", "HOD", "Dean"
}, { 
  timestamps: true,
  toJSON: {
    transform: (doc, ret) => {
      ret.id = ret._id;
      delete ret._id;
      delete ret.__v;
      delete ret.passwordHash;
      return ret;
    }
  }
});

module.exports = mongoose.model('Admin', AdminSchema);
