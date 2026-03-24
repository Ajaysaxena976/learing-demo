export class PenaltyRules {
    static calculateLateSubmissionPenalty(daysLate: number): number {
        return daysLate * 2;
    }
}
