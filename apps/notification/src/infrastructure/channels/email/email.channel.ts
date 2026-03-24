import { env } from '../../../config/env';
import * as https from 'https';

export class EmailChannel {
    async send(to: string, subject: string, body: string, retryCount = 3): Promise<any> {
        console.log(`[EmailChannel] Attempting to send email to: ${to}, subject: ${subject}`);
        if (process.env.NODE_ENV === 'test') {
            console.log(`[Mock Email] To: ${to}, Subject: ${subject}`);
            return;
        }

        const auth = Buffer.from(`api:${env.mailgun.apiKey}`).toString('base64');
        const postData = new URLSearchParams({
            from: env.mailgun.sender || `Magnum <mailgun@${env.mailgun.domain}>`,
            to: to,
            subject: subject,
            html: body
        }).toString();

        const options = {
            hostname: 'api.mailgun.net',
            path: `/v3/${env.mailgun.domain}/messages`,
            method: 'POST',
            headers: {
                'Authorization': `Basic ${auth}`,
                'Content-Type': 'application/x-www-form-urlencoded',
                'Content-Length': postData.length
            },
            timeout: 10000 // 10 second timeout
        };

        const attemptSend = (currentAttempt: number): Promise<any> => {
            return new Promise((resolve, reject) => {
                console.log(`[EmailChannel] Attempt ${currentAttempt}/${retryCount} - Calling Mailgun API...`);

                const req = https.request(options, (res) => {
                    let data = '';
                    res.on('data', (chunk) => data += chunk);
                    res.on('end', () => {
                        if (res.statusCode && res.statusCode < 300) {
                            console.log(`[Email Success] To: ${to}, Attempt: ${currentAttempt}, Response: ${data}`);
                            resolve(data);
                        } else {
                            const errorMsg = `Mailgun API Error [${res.statusCode}]: ${data}`;
                            console.error(`[Email Error] Attempt: ${currentAttempt}, Msg: ${errorMsg}`);
                            reject(new Error(errorMsg));
                        }
                    });
                });

                req.on('error', (e) => {
                    console.error(`[Email Connection Error] Attempt: ${currentAttempt}, Msg: ${e.message}`);
                    reject(e);
                });

                req.on('timeout', () => {
                    req.destroy();
                    reject(new Error('Mailgun API Timeout after 10s'));
                });

                req.write(postData);
                req.end();
            });
        };

        for (let i = 1; i <= retryCount; i++) {
            try {
                return await attemptSend(i);
            } catch (err) {
                if (i === retryCount) throw err;
                const delay = Math.pow(2, i) * 1000; // Exponential backoff: 2s, 4s...
                console.warn(`[EmailChannel] Retrying in ${delay}ms...`);
                await new Promise(res => setTimeout(res, delay));
            }
        }
    }
}
