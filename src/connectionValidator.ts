import type { EvidenceConnection } from './EvidenceBoard';

export function validateConnection(
    from: string,
    to: string,
    expectedConnections: EvidenceConnection[],
) {
    const match = expectedConnections.find(
        (connection) =>
            (connection.from === from && connection.to === to) ||
            (connection.from === to && connection.to === from),
    );
    if (match) {
        return {
            status: 'supported' as const,
            explanation: match.label,
        };
    }

    return {
        status: 'unsupported' as const,
        explanation:
            'The available records do not establish a direct relationship between these clues.',
    };
}