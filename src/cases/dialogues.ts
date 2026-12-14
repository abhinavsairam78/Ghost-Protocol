export type DialogueQuestion = {
    id: string;
    personId: string;
    question: string;
    response: string;
    requiredEvidence: string[];
    testimonyTitle?: string;
}