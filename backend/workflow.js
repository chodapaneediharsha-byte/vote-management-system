const axios = require('axios');

const API = 'http://localhost:5000/api'; // backend API base

// Helper to login and get tokens
async function login(email, password) {
  const { data } = await axios.post(`${API}/auth/login`, { email, password }, { headers: { 'Content-Type': 'application/json' } });
  return data;
}

async function main() {
  try {
    console.log('--- Admin login ---');
    const admin = await login('admin@vote.com', 'admin123');
    console.log('Admin access token:', admin.accessToken);

    console.log('\n--- Register pending voter (Jane) ---');
    const regResp = await axios.post(`${API}/auth/register`, {
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'voter123',
      phoneNumber: '9999999999',
      region: 'TestRegion'
    }, { headers: { 'Content-Type': 'application/json' } });
    console.log('Register response:', regResp.data);

    console.log('\n--- Admin fetch pending voters ---');
    const pending = await axios.get(`${API}/admin/voters/pending`, { headers: { Authorization: `Bearer ${admin.accessToken}` } });
    console.log('Pending voters count:', pending.data.voters.length);
    const pendingVoter = pending.data.voters.find(v => v.email === 'jane@example.com');
    if (!pendingVoter) throw new Error('Pending voter not found');

    console.log('\n--- Admin approve pending voter ---');
    const approve = await axios.patch(`${API}/admin/voters/${pendingVoter._id}/approve`, {}, { headers: { Authorization: `Bearer ${admin.accessToken}` } });
    console.log('Approve response:', approve.data);

    console.log('\n--- Admin creates an election ---');
    const now = new Date();
    const later = new Date(now.getTime() + 60 * 60 * 1000); // +1h
    const electionResp = await axios.post(`${API}/elections`, {
      title: 'Test Election',
      startTime: now.toISOString(),
      endTime: later.toISOString(),
      candidates: [{ name: 'Alice' }, { name: 'Bob' }]
    }, { headers: { Authorization: `Bearer ${admin.accessToken}` } });
    console.log('Election created:', electionResp.data);
    const electionId = electionResp.data.election._id;

    console.log('\n--- Voter (Jane) login ---');
    const voter = await login('jane@example.com', 'voter123');
    console.log('Voter access token:', voter.accessToken);

    console.log('\n--- Voter casts a vote ---');
    const candidateId = electionResp.data.election.candidates[0]._id; // first candidate
    const voteResp = await axios.post(`${API}/votes`, {
      electionId,
      candidateId
    }, { headers: { Authorization: `Bearer ${voter.accessToken}` } });
    console.log('Vote response:', voteResp.data);

    console.log('\n--- All steps completed successfully ---');
  } catch (err) {
    if (err.response) {
      console.error('Error status:', err.response.status);
      console.error('Error data:', err.response.data);
    } else {
      console.error('Error:', err.message);
    }
  }
}

main();
