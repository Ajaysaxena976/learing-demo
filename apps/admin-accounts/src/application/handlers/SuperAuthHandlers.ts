import { AdminRepository } from '../../infrastructure/db/repositories/AdminRepository';
import { SecurityQuestionRepository } from '../../infrastructure/db/repositories/SecurityQuestionRepository';
import { KeycloakAuthService } from '@platform/auth';
import * as crypto from 'crypto';

// Simple Token Utils
const SECRET = process.env.JWT_SECRET || 'dev-secret-super-auth';

function sign(payload: any, expiresInSeconds: number): string {
    const data = JSON.stringify({ ...payload, exp: Date.now() + expiresInSeconds * 1000 });
    const b64 = Buffer.from(data).toString('base64');
    const signature = crypto.createHmac('sha256', SECRET).update(b64).digest('hex');
    return `${b64}.${signature}`;
}

function verify(token: string): any {
    const parts = token.split('.');
    if (parts.length !== 2) throw new Error('Invalid token format');
    const [b64, signature] = parts;

    const expectedSig = crypto.createHmac('sha256', SECRET).update(b64).digest('hex');
    if (expectedSig !== signature) throw new Error('Invalid token signature');

    const payload = JSON.parse(Buffer.from(b64, 'base64').toString());
    if (Date.now() > payload.exp) throw new Error('Token expired');
    return payload;
}

// LEVEL 1: GATE
export class GetGateHandler {
    constructor(private repo: SecurityQuestionRepository) { }
    async execute() {
        const q = await this.repo.getRandomQuestion();
        if (!q) throw new Error('No security questions configured');
        return { id: q.id, question: q.question };
    }
}

export class VerifyGateHandler {
    constructor(private repo: SecurityQuestionRepository) { }
    async execute(id: string, answer: string) {
        const q = await this.repo.findById(id);
        if (!q) throw new Error('Question not found');

        if (q.answer.trim().toLowerCase() !== answer.trim().toLowerCase()) {
            throw new Error('Incorrect Answer');
        }

        // Generate GATE TOKEN (Valid for 5 mins)
        // This token proves they passed Level 1
        return {
            gateToken: sign({ type: 'GATE_PASS' }, 300)
        };
    }
}

// LEVEL 2: CREDENTIALS
export class VerifyCredentialsHandler {
    constructor(
        private adminRepo: AdminRepository,
        private authService: KeycloakAuthService
    ) { }

    async execute(email: string, pass: string, gateToken: string) {
        // 1. Verify Gate Token
        const payload = verify(gateToken);
        if (payload.type !== 'GATE_PASS') throw new Error('Invalid or Expired Gate Token. Please restart security check.');

        // 2. Verify Keycloak
        let authData;
        try {
            authData = await this.authService.login(email, pass);
        } catch (e: any) {
            console.error('Login Failed Detailed Error:', e.message || e);
            if (e.cause) console.error('Cause:', e.cause);
            throw new Error(`Invalid Credentials (DEBUG: ${e.message})`);
        }

        // 3. Check Role
        const admin = await this.adminRepo.findByEmail(email);
        if (!admin || admin.role.name !== 'SUPER_ADMIN') {
            throw new Error('Access Denied: Not a Super Admin');
        }

        // 4. Generate OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        await this.adminRepo.saveOtp(admin.id.value, otp);

        // Mocking EMAIL sending
        console.log(`[SUPER-AUTH] 🌟 OTP for ${email}: ${otp} 🌟`);

        // Return OTP Pending Token
        // We embed the Keycloak Auth Data here to retrieve later
        return {
            otpRequired: true,
            debugOtp: otp, // EXPOSED FOR DEV DEBUGGING
            otpToken: sign({
                type: 'OTP_PENDING',
                sub: admin.id.value,
                email: admin.email,
                authData: authData // Encapsulated session
            }, 300)
        };
    }
}

// LEVEL 3: OTP
export class VerifyOtpHandler {
    constructor(private adminRepo: AdminRepository) { }

    async execute(otp: string, otpToken: string) {
        // 1. Verify Token
        const payload = verify(otpToken);
        if (payload.type !== 'OTP_PENDING') throw new Error('Invalid OTP Session');

        // 2. Verify OTP in DB
        const isValid = await this.adminRepo.verifyOtpAndClear(payload.sub, otp);
        if (!isValid) throw new Error('Invalid or Expired OTP');

        // 3. Return Final Credentials
        const admin = await this.adminRepo.findById(payload.sub);

        return {
            ...payload.authData, // Access Token, Refresh Token
            user: {
                id: admin?.id.value,
                email: admin?.email,
                role: admin?.role,
                securityLevel: 'MAXIMUM_3_LEVEL'
            }
        };
    }
}
