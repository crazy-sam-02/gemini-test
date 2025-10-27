const mongoose = require('mongoose');

const AttemptSchema = new mongoose.Schema({
  testId: { type: mongoose.Schema.Types.ObjectId, ref: 'Test', required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  answers: [{ questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' }, selectedOption: Number, timeTakenSec: Number }],
  score: { type: Number },
  startedAt: { type: Date, required: true },
  finishedAt: { type: Date },
  suspiciousEvents: [{ type: { type: String }, timestamp: Date, metadata: {} }],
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

module.exports = mongoose.model('Attempt', AttemptSchema);
