const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

let authToken = '';
const testEmail = `test${Date.now()}@example.com`;
const testPassword = 'TestPass123!';

async function testApi() {
  console.log('=== DHA Portal API Test Suite ===\n');

  try {
    console.log('1. Testing Health Check...');
    const health = await axios.get(`${BASE_URL}/health`);
    console.log('   ✓ Health:', health.data.status);
    console.log('   ✓ Storage:', health.data.storage);
    console.log('   ✓ Email:', health.data.email);
    console.log('');

    console.log('2. Testing User Registration...');
    const registerRes = await axios.post(`${BASE_URL}/auth/register`, {
      email: testEmail,
      password: testPassword,
      firstName: 'John',
      surname: 'Doe',
      idNo: '12345678',
      phone: '+254712345678',
      county: 'Nairobi',
      gender: 'Male'
    });
    console.log('   ✓ Registration:', registerRes.data.message);
    console.log('   ✓ User ID:', registerRes.data.user.id);
    authToken = registerRes.data.token;
    console.log('');

    console.log('3. Testing User Login...');
    const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
      email: testEmail,
      password: testPassword
    });
    console.log('   ✓ Login:', loginRes.data.message);
    console.log('   ✓ Token received:', authToken.substring(0, 20) + '...');
    console.log('');

    console.log('4. Testing Get User Profile...');
    const profileRes = await axios.get(`${BASE_URL}/user`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('   ✓ User:', profileRes.data.firstName, profileRes.data.surname);
    console.log('   ✓ Email:', profileRes.data.email);
    console.log('');

    console.log('5. Testing Password Reset Request...');
    const resetRes = await axios.post(`${BASE_URL}/auth/forgot-password`, {
      email: testEmail
    });
    console.log('   ✓ Reset:', resetRes.data.message);
    console.log('   (Check email for temporary password)');
    console.log('');

    console.log('6. Testing Application Submission...');
    const jobData = {
      jobId: 'DHA-JOB-001',
      jobTitle: 'Project County Support Officer',
      jobRef: 'DHA/001/2026',
      formData: {
        age: 28,
        ethnicGroup: 'Kikuyu',
        homeCounty: 'Nairobi',
        disabilityStatus: 'None',
        educationBackground: [{
          level: 'Bachelor',
          fieldOfStudy: 'Computer Science',
          institution: 'University of Nairobi',
          year: 2018
        }],
        workExperience: [{
          field: 'IT',
          years: 3
        }],
        professionalCerts: 'AWS Certified',
        statementOfSuitability: 'I am passionate about digital health and believe I can contribute significantly to this program.'
      }
    };

    const appRes = await axios.post(`${BASE_URL}/applications`, jobData, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('   ✓ Application:', appRes.data.message);
    console.log('   ✓ Application ID:', appRes.data.applicationId);
    console.log('   ✓ Reference Number:', appRes.data.referenceNumber);
    console.log('   ✓ Submitted At:', appRes.data.submittedAt);
    console.log('');

    console.log('7. Testing Get Applications...');
    const appsRes = await axios.get(`${BASE_URL}/applications`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('   ✓ Applications count:', appsRes.data.length);
    if (appsRes.data.length > 0) {
      console.log('   ✓ First application:', appsRes.data[0].jobTitle);
      console.log('   ✓ Reference:', appsRes.data[0].referenceNumber);
      console.log('   ✓ Status:', appsRes.data[0].status);
    }
    console.log('');

    console.log('8. Testing Password Change...');
    const changeRes = await axios.post(`${BASE_URL}/auth/change-password`, {
      currentPassword: testPassword,
      newPassword: 'NewPass123!',
      confirmPassword: 'NewPass123!'
    }, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('   ✓ Password change:', changeRes.data.message);
    console.log('');

    console.log('9. Testing Invalid Registration (duplicate email)...');
    try {
      await axios.post(`${BASE_URL}/auth/register`, {
        email: testEmail,
        password: testPassword,
        firstName: 'Jane',
        surname: 'Smith'
      });
    } catch (e) {
      console.log('   ✓ Expected error:', e.response.data.code);
    }
    console.log('');

    console.log('10. Testing Weak Password...');
    try {
      await axios.post(`${BASE_URL}/auth/register`, {
        email: `weak${Date.now()}@example.com`,
        password: 'weak',
        firstName: 'Weak',
        surname: 'Password'
      });
    } catch (e) {
      console.log('   ✓ Expected error:', e.response.data.code);
    }
    console.log('');

    console.log('=== All Tests Passed! ===\n');

  } catch (error) {
    console.error('Test failed:', error.response?.data || error.message);
    process.exit(1);
  }
}

testApi();
