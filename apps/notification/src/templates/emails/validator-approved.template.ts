export const ValidatorApprovedEmailTemplate = (firstName: string, email: string, password: string, loginLink: string, validatorId: string) => {
    return `
        <div style="font-family: inherit;">
            <h2 style="color: #10b981; margin-bottom: 24px;">Welcome, Validator!</h2>
            <p style="color: #64748b; font-size: 16px; line-height: 1.6; margin-bottom: 16px;">
                Hello ${firstName},
            </p>
            <p style="color: #64748b; font-size: 16px; line-height: 1.6; margin-bottom: 24px;">
                Your validator nomination has been officially approved. We have created your secure account for the Magnum network.
            </p>
            
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 24px; margin-bottom: 32px;">
                <p style="color: #475569; font-weight: 600; font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 16px;">Your Login Credentials</p>
                
                <div style="margin-bottom: 12px;">
                    <span style="color: #64748b; font-size: 14px; display: block; margin-bottom: 4px;">Validator Unique ID</span>
                    <span style="color: #2563eb; font-family: monospace; font-size: 16px; font-weight: 700; background: #eff6ff; padding: 4px 8px; border-radius: 4px;">${validatorId}</span>
                </div>

                <div style="margin-bottom: 12px;">
                    <span style="color: #64748b; font-size: 14px; display: block; margin-bottom: 4px;">Email</span>
                    <span style="color: #0f172a; font-family: monospace; font-size: 16px; font-weight: 600;">${email}</span>
                </div>
                
                <div style="margin-bottom: 0;">
                    <span style="color: #64748b; font-size: 14px; display: block; margin-bottom: 4px;">Temporary Password</span>
                    <span style="color: #ef4444; font-family: monospace; font-size: 18px; font-weight: 700; background: #fee2e2; padding: 4px 8px; border-radius: 4px;">${password}</span>
                </div>
            </div>

            <div style="text-align: center; margin-bottom: 32px;">
                <a href="${loginLink}" style="background: #2563eb; color: #ffffff; padding: 14px 28px; border-radius: 6px; text-decoration: none; font-weight: 600; font-size: 16px; display: inline-block;">
                    Access Validator Dashboard
                </a>
            </div>

            <p style="color: #ef4444; font-size: 14px; font-style: italic;">
                Important: For security, please change your password immediately after your first login.
            </p>
        </div>
    `;
};
