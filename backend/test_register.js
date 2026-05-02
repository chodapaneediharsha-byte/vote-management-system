const axios = require('axios');

(async () => {
  try {
    const response = await axios.post('http://localhost:5000/api/auth/register', {
      name: 'Test User',
      email: 'testuser@example.com',
      password: 'password123',
      phoneNumber: '1234567890',
      region: 'TestRegion'
    }, {
      headers: { 'Content-Type': 'application/json' }
    });
    console.log('Register response:', response.data);
  } catch (err) {
    if (err.response) {
      console.error('Error response:', err.response.status, err.response.data);
    } else {
      console.error('Error:', err.message);
    }
  }
})();
