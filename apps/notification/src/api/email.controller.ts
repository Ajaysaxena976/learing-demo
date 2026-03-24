import { EmailChannel } from '../infrastructure/channels/email/email.channel';
import { VerificationEmailTemplate } from '../templates';
import { success } from '@platform/types';
import { env } from '../config/env';

export class EmailController {
    constructor(private readonly emailChannel: EmailChannel) { }

    sendVerificationEmail = async (req: any, res: any, next: any) => {
        try {
            console.log('[EmailController] Received verification email request:', req.body);
            const { email, token } = req.body;
            if (!email || !token) {
                return res.status(400).json({ success: false, message: 'Email and token are required' });
            }

            const link = `${env.gatewayUrl}/verify-email?token=${token}`;
            const body = VerificationEmailTemplate('Magnum User', link);

            await this.emailChannel.send(email, 'Verify Your Email - Magnum', body);

            res.status(200).json(success(null, 'Verification email sent successfully', 200));
        } catch (error: any) {
            console.error('[EmailController] Failed to send email:', error);
            res.status(500).json({
                success: false,
                message: `Failed to send email: ${error.message}`,
                reason: error.message
            });
        }
    }
}
