const http = require('http');

const API_BASE = 'http://localhost:3000/api/v1/accounts';
const TEST_EMAIL = `test_${Date.now()}@yopmail.com`;
const TEST_PASSWORD = 'Password123!';

async function request(path, method, body = null, headers = {}) {
    return new Promise((resolve, reject) => {
        const url = `${API_BASE}${path}`;
        const options = {
            method,
            headers: {
                'Content-Type': 'application/json',
                ...headers
            }
        };

        const req = http.request(url, options, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(data);
                    resolve({ status: res.statusCode, body: parsed });
                } catch (e) {
                    resolve({ status: res.statusCode, body: data });
                }
            });
        });

        req.on('error', reject);
        if (body) req.write(JSON.stringify(body));
        req.end();
    });
}

async function runTest() {
    console.log(`🚀 Starting Full Flow Test for: ${TEST_EMAIL}`);

    // 1. Initiate Verification
    console.log('\n1. Initiating Verification...');
    const initRes = await request('/initiate-verify', 'POST', { email: TEST_EMAIL });
    console.log('Result:', initRes.status, initRes.body.message || initRes.body);

    if (initRes.status !== 200) {
        console.error('Failed to initiate verification. Is the Notification service running?');
        return;
    }

    // Since we can't read the email, we need to find the token in the DB directly
    // I will use a helper to get the token from the EmailVerification table
    console.log('\n2. Retrieving verification token from DB...');
    // I'll use a small prisma call for this
    const { PrismaClient } = require('../apps/accounts/src/infrastructure/db/prisma/generated');
    const prisma = new PrismaClient();
    const verification = await prisma.emailVerification.findUnique({ where: { email: TEST_EMAIL } });

    if (!verification) {
        console.error('No verification record found in DB!');
        await prisma.$disconnect();
        return;
    }
    const token = verification.token;
    console.log('Token found:', token);

    // 2.5 Verify Email (Simulate clicking the link)
    console.log('\n2.5 Verifying Email...');
    const verifyRes = await request(`/verify-email?token=${token}`, 'GET');
    console.log('Result:', verifyRes.status); // Usually returns HTML success page

    // 3. Register
    console.log('\n3. Registering Student...');
    const regRes = await request('/student/register', 'POST', {
        email: TEST_EMAIL,
        password: TEST_PASSWORD,
        confirmPassword: TEST_PASSWORD,
        token: token
    });
    console.log('Result:', regRes.status, regRes.body);

    if (regRes.status !== 201) {
        console.error('Registration failed!');
        await prisma.$disconnect();
        return;
    }

    // 4. Login
    console.log('\n4. Logging in...');
    const loginRes = await request('/student/login', 'POST', {
        email: TEST_EMAIL,
        password: TEST_PASSWORD
    });
    console.log('Result:', loginRes.status, loginRes.body.success ? 'Login Successful' : loginRes.body);

    if (loginRes.status !== 200) {
        console.error('Login failed!');
        await prisma.$disconnect();
        return;
    }
    const accessToken = loginRes.body.data.access_token;

    // 5. Get Profile
    console.log('\n5. Getting Profile...');
    const profileRes = await request('/student/profile', 'GET', null, {
        'Authorization': `Bearer ${accessToken}`
    });
    console.log('Result:', profileRes.status, JSON.stringify(profileRes.body.data, null, 2));

    // 6. Update Profile
    console.log('\n6. Updating Profile...');
    const updateRes = await request('/student/profile', 'PATCH', {
        firstName: 'Test',
        lastName: 'User',
        mobileNumber: '1234567890'
    }, {
        'Authorization': `Bearer ${accessToken}`
    });
    console.log('Result:', updateRes.status, updateRes.body.success ? 'Update Successful' : updateRes.body);

    // Final DB Check
    const dbUser = await prisma.user.findUnique({
        where: { email: TEST_EMAIL },
        include: { studentProfile: true }
    });
    console.log('\n--- Final DB State ---');
    console.log(JSON.stringify(dbUser, null, 2));

    await prisma.$disconnect();
}

runTest().catch(console.error);
