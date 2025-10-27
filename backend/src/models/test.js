const mongoose = require('mongoose');
const crypto = require('crypto');

const TestSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  questions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
  durationMinutes: { type: Number, default: 30 },
  attemptsAllowed: { type: Number, default: 1 },
  shuffleQuestions: { type: Boolean, default: true },
  shuffleOptions: { type: Boolean, default: true },
  assignedTo: {
    semester: { type: String },
    section: { type: String }
  },
  startAt: { type: Date },
  endAt: { type: Date },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  shareToken: { type: String, unique: true, sparse: true }, // Unique shareable link token
}, { 
  timestamps: true,
  toJSON: {
    transform: (doc, ret) => {
      ret.id = ret._id;
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  }
});

// Method to generate a unique share token
TestSchema.methods.generateShareToken = async function() {
  if (!this.shareToken) {
    this.shareToken = crypto.randomBytes(16).toString('hex');
    await this.save();
  }
  return this.shareToken;
};

module.exports = mongoose.model('Test', TestSchema);
