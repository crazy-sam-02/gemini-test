const Joi = require('joi');

// Student registration schema
const registerStudentSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).max(128).required(),
  semester: Joi.string().required(),
  section: Joi.string().required(),
  year: Joi.number().integer().required(),
  dept: Joi.string().required(),
  enrollmentNumber: Joi.string().required(),
  registerNumber: Joi.string().required()
});

// Admin registration schema
const registerAdminSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).max(128).required(),
  semester: Joi.string().required(),
  section: Joi.string().required(),
  year: Joi.number().integer().required(),
  dept: Joi.string().required(),
  adminId: Joi.string().optional().allow(''),
  designation: Joi.string().optional().allow('')
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

const questionInlineSchema = Joi.object({
  text: Joi.string().min(1).required(),
  options: Joi.array().items(Joi.string().min(1)).min(2).required(),
  correctOptionIndex: Joi.number().integer().min(0).required()
});

const createTestSchema = Joi.object({
  title: Joi.string().min(1).required(),
  description: Joi.string().allow('').optional(),
  durationMinutes: Joi.number().integer().min(1).optional(),
  attemptsAllowed: Joi.number().integer().min(1).optional(),
  shuffleQuestions: Joi.boolean().optional(),
  shuffleOptions: Joi.boolean().optional(),
  assignedTo: Joi.object({
    semester: Joi.string().optional().allow(''),
    section: Joi.string().optional().allow('')
  }).optional(),
  startAt: Joi.date().iso().optional(),
  endAt: Joi.date().iso().optional(),
  questions: Joi.array().items(
    Joi.alternatives().try(Joi.string(), questionInlineSchema)
  ).min(1).required()
});

const submitSchema = Joi.object({
  attemptId: Joi.string().required(),
  answers: Joi.array().items(
    Joi.object({
      questionId: Joi.string().required(),
      selectedOption: Joi.number().required(),
      timeTakenSec: Joi.number().optional()
    })
  ).required(),
  suspiciousEvents: Joi.array().items(
    Joi.object({
      type: Joi.string().required(),
      timestamp: Joi.date().iso().optional(),
      metadata: Joi.object().optional()
    })
  ).optional()
});

module.exports = {
  registerStudentSchema,
  registerAdminSchema,
  loginSchema,
  createTestSchema,
  submitSchema
};
