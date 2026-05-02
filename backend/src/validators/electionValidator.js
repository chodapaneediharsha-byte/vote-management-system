const { z } = require('zod');

const createElectionSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(200),
  startTime: z.string().refine((val) => !isNaN(Date.parse(val)), { message: "Invalid startTime" }),
  endTime: z.string().refine((val) => !isNaN(Date.parse(val)), { message: "Invalid endTime" }),
  allowedVoters: z.array(z.string()).optional(),
  candidates: z.array(z.object({
    name: z.string().min(1, 'Candidate name is required')
  })).min(2, 'At least 2 candidates are required')
});

const updateElectionStatusSchema = z.object({
  status: z.enum(['Active', 'Ended', 'Upcoming'], { errorMap: () => ({ message: 'Status must be Active, Ended, or Upcoming' }) })
});

module.exports = { createElectionSchema, updateElectionStatusSchema };
