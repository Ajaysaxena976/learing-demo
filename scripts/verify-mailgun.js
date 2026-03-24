const https = require('https');
const path = require('path');
const fs = require('fs');
const { URLSearchParams } = require('url');

// Suppress dotenv logs/tips
process.env.DOTENV_SILENT = 'true';
const dotenv = require('dotenv');

// Load env from notification service
const envPath = path.join(__dirname, '../apps/notification/.env');
if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath, quiet: true });
} else {
    console.error('❌ Notification .env file not found at:', envPath);
    process.exit(1);
}

const MAILGUN_API_KEY = process.env.MAILGUN_API_KEY;
const MAILGUN_DOMAIN = process.env.MAILGUN_DOMAIN;
const MAILGUN_SENDER = process.env.MAILGUN_SENDER;

async function checkDomainStatus(auth) {
    console.log('🔍 Checking Domain Status...');
    const options = {
        hostname: 'api.mailgun.net',
        path: `/v3/domains/${MAILGUN_DOMAIN}`,
        method: 'GET',
        headers: {
            'Authorization': `Basic ${auth}`
        }
    };

    return new Promise((resolve) => {
        const req = https.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                try {
                    const info = JSON.parse(data);
                    if (info.domain) {
                        console.log(`  - State: ${info.domain.state.toUpperCase()}`);
                        console.log(`  - Type: ${info.domain.type}`);
                        console.log(`  - SPF: ${info.domain.spf_verified ? '✅ VERIFIED' : '❌ NOT VERIFIED'}`);
                        console.log(`  - DKIM: ${info.domain.dkim_verified ? '✅ VERIFIED' : '❌ NOT VERIFIED'}`);

                        if (info.domain.state !== 'active') {
                            console.warn('  ⚠️ WARNING: Your domain is NOT active. It may only send to "Authorized Recipients".');
                        }
                    } else {
                        console.error('  ❌ Domain info not found. Check if the domain name is correct.');
                    }
                } catch (e) {
                    console.error('  ❌ Error parsing domain info:', e.message);
                }
                resolve();
            });
        });
        req.on('error', (e) => resolve());
        req.end();
    });
}

async function verifyMailgun() {
    console.log('🚀 Starting Mailgun Validation...');
    const auth = Buffer.from(`api:${MAILGUN_API_KEY}`).toString('base64');

    await checkDomainStatus(auth);

    console.log('-------------------------------');
    console.log(`📡 Domain: ${MAILGUN_DOMAIN}`);
    console.log(`🔑 API Key: ${MAILGUN_API_KEY ? '****' + MAILGUN_API_KEY.slice(-5) : 'MISSING'}`);
    console.log(`📧 Sender: ${MAILGUN_SENDER}`);
    console.log('-------------------------------');

    if (!MAILGUN_API_KEY || !MAILGUN_DOMAIN) {
        console.error('❌ Error: MAILGUN_API_KEY or MAILGUN_DOMAIN is missing in .env');
        return;
    }

    const testEmail = process.argv[2] || 'adminshubham@yopmail.com'; // Default or from args
    console.log(`📝 Target Test Email: ${testEmail}`);

    // Using URLSearchParams as in the service
    const bodyParams = new URLSearchParams();
    bodyParams.append('from', MAILGUN_SENDER || `Magnum <noreply@${MAILGUN_DOMAIN}>`);
    bodyParams.append('to', testEmail);
    bodyParams.append('subject', 'Magnum Mailgun Connectivity Test');
    bodyParams.append('text', `Hello! This is a test email from Magnum's verification script.
    
Timestamp: ${new Date().toISOString()}
Domain: ${MAILGUN_DOMAIN}

If you receive this, your Mailgun integration is working perfectly!`);

    const postData = bodyParams.toString();

    const options = {
        hostname: 'api.mailgun.net',
        path: `/v3/${MAILGUN_DOMAIN}/messages`,
        method: 'POST',
        headers: {
            'Authorization': `Basic ${auth}`,
            'Content-Type': 'application/x-www-form-urlencoded',
            'Content-Length': Buffer.byteLength(postData)
        }
    };

    console.log('⏳ Sending request to Mailgun API...');

    return new Promise((resolve) => {
        const req = https.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', async () => {
                console.log(`📊 Status Code: ${res.statusCode}`);

                try {
                    const response = JSON.parse(data);
                    if (res.statusCode >= 200 && res.statusCode < 300) {
                        console.log('✅ SUCCESS: Mailgun accepted the message!');
                        const messageId = response.id.replace(/[<>]/g, '');
                        console.log(`🆔 Message ID: ${messageId}`);
                        console.log(`💬 Message: ${response.message}`);

                        console.log('\n🔍 Now checking delivery logs (Events API)...');
                        await checkEvents(messageId, auth);
                    } else {
                        console.error('❌ FAILED: Mailgun returned an error.');
                        console.error(`🔍 Error Detail: ${response.message || data}`);

                        if (res.statusCode === 401) {
                            console.error('💡 Tip: Your API Key might be invalid.');
                        } else if (res.statusCode === 404) {
                            console.error('💡 Tip: Your Domain might be incorrect or not active.');
                        }
                    }
                } catch (e) {
                    console.error('❌ Error parsing response:', data);
                }
                resolve();
            });
        });

        req.on('error', (e) => {
            console.error('❌ Connection Error:', e.message);
            resolve();
        });

        req.write(postData);
        req.end();
    });
}

async function checkEvents(messageId, auth) {
    // We wait a few seconds for Mailgun to process the event
    console.log('⏳ Waiting 5 seconds for Mailgun to process events...');
    await new Promise(r => setTimeout(r, 5000));

    const options = {
        hostname: 'api.mailgun.net',
        path: `/v3/${MAILGUN_DOMAIN}/events?message-id=${encodeURIComponent('<' + messageId + '>')}`,
        method: 'GET',
        headers: {
            'Authorization': `Basic ${auth}`
        }
    };

    return new Promise((resolve) => {
        const req = https.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                try {
                    const logs = JSON.parse(data);
                    if (logs.items && logs.items.length > 0) {
                        console.log(`✅ Found ${logs.items.length} event(s) for this message:`);
                        logs.items.forEach(item => {
                            const time = new Date(item.timestamp * 1000).toLocaleTimeString();
                            console.log(`  - [${time}] ${item.event.toUpperCase()}: ${item.recipient}`);

                            if (item['delivery-status']) {
                                console.log(`    ℹ️ Status: ${item['delivery-status'].code} - ${item['delivery-status'].message || 'N/A'}`);
                                if (item['delivery-status'].description) {
                                    console.log(`    ℹ️ Description: ${item['delivery-status'].description}`);
                                }
                            }

                            if (item.event === 'failed') {
                                console.error(`    🔴 REASON: ${item.reason || 'Unknown failure'}`);
                                if (item['delivery-status']?.code === 605 || item.reason === 'suppress-bounce') {
                                    console.error('    💡 Tip: This email is in your suppression list! Clear it in the Mailgun dashboard.');
                                }
                                if (item.reason === 'hard-bounce') {
                                    console.error('    💡 Tip: The recipient email address does not exist.');
                                }
                            }
                        });
                    } else {
                        console.log('⚠️ No logs found yet. The email might still be in the queue or the region (US/EU) might be incorrect.');
                        console.log('💡 Note: If your domain is in the EU region, we need to use api.eu.mailgun.net');
                    }
                } catch (e) {
                    console.error('❌ Error checking logs:', e.message);
                }
                resolve();
            });
        });
        req.on('error', (e) => resolve());
        req.end();
    });
}

verifyMailgun().then(() => {
    console.log('-------------------------------');
    console.log('🏁 Validation Complete.');
});
