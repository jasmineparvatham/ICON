const axios = require('axios');

async function test() {
  try {
    // First login to get a token
    const loginRes = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'jasmin@example.com', // wait, I don't know an email. I'll just skip auth and see if it's a 404 or what.
    });
  } catch(e) {
    console.log(e.response?.status, e.response?.data);
  }
}
test();
