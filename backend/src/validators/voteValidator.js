const { z } = require('zod');

const castVoteSchema = z.object({
  electionId: z.string().min(1, 'Election ID is required'),
  candidateId: z.string().min(1, 'Candidate ID is required')
});

module.exports = { castVoteSchema };
