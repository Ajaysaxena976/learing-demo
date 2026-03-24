export class SubmitValidatorNomination {
    constructor(
        public readonly email: string,
        public readonly firstName: string,
        public readonly lastName: string,
        public readonly mobileNumber: string,
        public readonly country: string,
        public readonly timeZone: string,
        public readonly currentAffiliation: string,
        public readonly yearOfExp: string,
        public readonly motivationStatement: string,
        public readonly primaryDomain: string[],
        public readonly secondaryDomain: string[],
        public readonly preferredReviewType: string[],
        public readonly highestQualification: string,
        public readonly validatorType: string,
        public readonly availability: string,
        public readonly priorReviewingExp: boolean,
        public readonly linkedInUrl?: string,
        public readonly githubUrl?: string,
        public readonly googleScholarUrl?: string,
        public readonly researchPublicationUrl?: string,
        public readonly institutionAffiliationUrl?: string,
        public readonly researchProfileLink?: string,
        public readonly portfolioLink?: string,
        public readonly contentChannel?: string,
        public readonly daoGovernanceParticipation?: boolean,
        public readonly communityLeadershipProof?: string,
        public readonly policyAcceptance?: {
            codeOfConduct: boolean;
            conflictOfInterestPolicy: boolean;
            rewardAndSlashingPolicy: boolean;
            dataPrivacyPolicy: boolean;
        },
        public readonly finalConfirmation?: boolean
    ) { }
}
