const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['student'], default: 'student', required: true },
  // Student fields - all required
  semester: { type: String, required: true },
  section: { type: String, required: true },
  year: { type: Number, required: true },
  dept: { type: String, required: true },
  enrollmentNumber: { type: String, unique: true, required: true },
  registerNumber: { type: String, unique: true, required: true },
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

module.exports = mongoose.model('User', UserSchema);
