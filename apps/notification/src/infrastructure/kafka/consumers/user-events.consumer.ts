import { EmailChannel } from '../../channels/email/email.channel';
import { VerificationEmailTemplate, ValidatorVerificationEmailTemplate } from '../../../templates';

const CONSUMER_VERSION = "2.5.0-TRACE";

export class UserEventsConsumer {
    constructor(private readonly emailChannel: EmailChannel) { }

    async handleUserRegistered(event: any): Promise<void> {
        const { email, name } = event.payload;
        const { WelcomeEmailTemplate } = await import('../../../templates');
        const { env } = await import('../../../config/env');
        const body = WelcomeEmailTemplate(name, env.frontendUrl);
        await this.emailChannel.send(email, 'Welcome to Magnum!', body);
    }

    async handleVerificationRequested(event: any): Promise<void> {
        const { email, context, verificationLink } = event.payload;

        console.log(`[Notification-Kafka] [V:${CONSUMER_VERSION}] 📧 TRIGGERING_EMAIL_FLOW | email=${email} | context=${context}`);

        if (!verificationLink) {
            console.error(`[Notification-Kafka] [V:${CONSUMER_VERSION}] ❌ MISSING_LINK: Verification link was not found in the payload for ${email}. Check producer logic.`);
            return;
        }

        console.log(`[Notification-Kafka] [V:${CONSUMER_VERSION}] 🔗 USING_LINK: ${verificationLink}`);

        if (context === 'validator') {
            console.log(`[Notification-Kafka] [V:${CONSUMER_VERSION}] 👔 TEMPLATE: VALIDATOR`);
            const body = ValidatorVerificationEmailTemplate(verificationLink);
            await this.emailChannel.send(email, 'Verify Your Validator Identity - Magnum', body);
            console.log(`[Notification-Kafka] [V:${CONSUMER_VERSION}] TEMPLATE_SENT: Validator (Nomination Flow) for ${email}`);
        } else {
            console.log(`[Notification-Kafka] [V:${CONSUMER_VERSION}] 👤 TEMPLATE: STANDARD_USER`);
            const body = VerificationEmailTemplate('Magnum User', verificationLink);
            await this.emailChannel.send(email, 'Verify Your Email - Magnum', body);
            console.log(`[Notification-Kafka] [V:${CONSUMER_VERSION}] TEMPLATE_SENT: Standard (Registration Flow) for ${email}`);
        }
    }

    async handleValidatorNominationReviewed(event: any): Promise<void> {
        const { email, status, adminRemarks } = event.payload;
        const { NominationReviewEmailTemplate } = await import('../../../templates');

        console.log(`[Notification-Kafka] 📧 SENDING_NOMINATION_REVIEW_EMAIL | email=${email} | status=${status}`);

        const body = NominationReviewEmailTemplate(status, adminRemarks);
        const subject = status === 'APPROVED' ? 'Validator Nomination Approved!' : 'Update on Your Validator Nomination';

        await this.emailChannel.send(email, subject, body);
        console.log(`[Notification-Kafka] ✅ NOMINATION_REVIEW_EMAIL_SENT | email=${email}`);
    }

    async handleValidatorApproved(event: any): Promise<void> {
        const { email, firstName, password, loginLink, validatorId } = event.payload;
        const { ValidatorApprovedEmailTemplate } = await import('../../../templates');

        console.log(`[Notification-Kafka] 📧 SENDING_VALIDATOR_WELCOME_EMAIL | email=${email} | validatorId=${validatorId}`);

        const body = ValidatorApprovedEmailTemplate(firstName, email, password, loginLink, validatorId);
        const subject = 'Welcome to Magnum Network - Validator Onboarding';

        await this.emailChannel.send(email, subject, body);
        console.log(`[Notification-Kafka] ✅ VALIDATOR_WELCOME_EMAIL_SENT | email=${email}`);
    }
}
