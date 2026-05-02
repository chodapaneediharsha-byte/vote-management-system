const { castVote } = require('../services/voteService');

const vote = async (req, res) => {
  const { electionId, candidateId } = req.body;
  const userId = req.user.id; // Attached by authMiddleware

  if (!electionId || !candidateId) {
    return res.status(400).json({ success: false, message: 'electionId and candidateId are required' });
  }

  try {
    const result = await castVote(userId, electionId, candidateId);
    return res.status(200).json(result);
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  vote
};
