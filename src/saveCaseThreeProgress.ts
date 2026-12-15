export const caseThreeReportKey = 'ghost-protocol:case-three:report:v1';

export function loadCaseThreeReportSubmitted(): boolean {
    try {
        return localStorage.getItem(caseThreeReportKey) === 'submitted';
    } catch {
        return false;
    }
}