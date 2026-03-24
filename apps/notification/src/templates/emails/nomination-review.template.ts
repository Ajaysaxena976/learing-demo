export const NominationReviewEmailTemplate = (status: string, remarks?: string) => {
    const isApproved = status === 'APPROVED';
    const title = isApproved ? 'Nomination Approved!' : 'Update on Your Nomination';
    const message = isApproved
        ? 'Congratulations! Your validator nomination has been approved. You can now proceed to set up your validator node.'
        : 'Thank you for your interest. Unfortunately, your validator nomination was not approved at this time.';

    return `
        <div style="font-family: inherit;">
            <h2 style="color: ${isApproved ? '#10b981' : '#f43f5e'}; margin-bottom: 24px;">${title}</h2>
            <p style="color: #64748b; font-size: 16px; line-height: 1.6; margin-bottom: 16px;">
                ${message}
            </p>
            ${remarks ? `
            <div style="background: #f8fafc; border-left: 4px solid #cbd5e1; padding: 16px; margin-bottom: 24px;">
                <p style="color: #475569; font-weight: 500; margin-bottom: 8px;">Admin Remarks:</p>
                <p style="color: #64748b; margin: 0;">${remarks}</p>
            </div>
            ` : ''}
            <p style="color: #64748b; font-size: 14px;">
                ${isApproved ? 'Please log in to your dashboard for next steps.' : 'You may contact support for more details.'}
            </p>
        </div>
    `;
};
