import { NotificationChannel } from '../channel.interface';

export class PushChannel implements NotificationChannel {
    async send(recipient: string, subject: string, body: string): Promise<void> {
        console.log(`[Push] To Device: ${recipient}, Message: ${body}`);
    }
}
