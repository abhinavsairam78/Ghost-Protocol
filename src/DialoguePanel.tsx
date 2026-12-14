import type { DialogueQuestion } from './cases/dialogues';

type DialoguePanelProps = {
    personId: string;
    personName: string;
    questions: DialogueQuestion[];
    savedEvidenceIds: string[];
    askedIds: string[];
    onAsk: (id: string) => void;
    onSaveTestimony: (id: string) => void;
};

export default function DialoguePanel({
    personId,
    personName,
    questions,
    savedEvidenceIds,
    askedIds,
    onAsk,
    onSaveTestimony,
}: DialoguePanelProps) {
    const availableQuestions = questions.filter(
        (question) =>
            question.personId === personId &&
            question.requiredEvidence.every((id) =>
                savedEvidenceIds.includes(id),
            ),
    );

    const conversation = askedIds.flatMap((id) => {
        const question = availableQuestions.find(
            (entry) => entry.id === id,
        );

        return question ? [question] : [];
    });

    return (
        <section className="dialogue-panel">
            <header className="dialogue-header">
                <h3>Interview . {personName}</h3>

                <span className="dialogue-status">
                    SESSION OPEN
                </span>
            </header>

            <div className="dialogue-history" aria-live="polite">
                {conversation.length === 0 && (
                    <p className="dialogue-empty">
                        Select a question to begin the interview.
                    </p>
                )}

                {conversation.map((entry) => (
                    <div className="dialogue-exchange" key={entry.id}>
                        <div className="dialogue-investigator">
                            <small>INVESTIGATOR</small>
                            <p>{entry.question}</p>
                        </div>

                        <div className="dialogue-character">
                            <small>{personName.toUpperCase()}</small>
                            <p>{entry.response}</p>
                            {entry.testimonyTitle && (
                                <button
                                    type="button"
                                    disabled={savedEvidenceIds.includes(`testimony:${entry.id}`)}
                                    onClick={() => onSaveTestimony(`testimony:${entry.id}`)}
                                >
                                    {savedEvidenceIds.includes(`testimony:${entry.id}`)
                                        ? 'Testimony saved'
                                        : 'Save as testimony'}
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            <div className="dialogue-questions">
                <h4>Available questions</h4>

                {availableQuestions.map((question) => (
                    <button
                        key={question.id}
                        type="button"
                        disabled={askedIds.includes(question.id)}
                        onClick={() => onAsk(question.id)}
                    >
                        {askedIds.includes(question.id) ? 'yes' : 'x'}
                        {question.question}
                    </button>
                ))}

                {availableQuestions.length > 0 &&
                    availableQuestions.every((question) =>
                        askedIds.includes(question.id),
                    ) && (
                        <p className="dialogue-empty">
                            All available questions answered. Continue investigating to unlock new topics.
                        </p>
                    )}
            </div>
        </section>
    );
}