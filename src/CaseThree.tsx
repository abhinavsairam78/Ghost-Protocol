import { useState } from 'react';

const discrepancyKey = 'ghost-protocol:case-three:order-discrepancy:v1';

const originalOrder = {
    records: 'A-17, A-22, A-31',
    destination: 'Restoration Annex',
};

const duplicateOrder = {
    records: 'A-17, A-22, A-31',
    destination: 'North Dispatch',
};

const comparisonChoices = [
    { id: 'records', label: 'The records listed' },
    { id: 'destination', label: 'The destination' },
] as const;



type CaseThreeProps = {
    onBack: () => void;
};

export default function CaseThree({ onBack }: CaseThreeProps) {

    const [discrepancySaved, setDiscrepancySaved] = useState(() => {
        try {
            return localStorage.getItem(discrepancyKey) === 'saved';
        } catch {
            return false;
        }
    });

    const [feedback, setFeedback] = useState('');

    function checkDiscrepancy(field: (typeof comparisonChoices)[number]['id']) {
        if (discrepancySaved) return;

        if (originalOrder[field] === duplicateOrder[field]) {
            setFeedback('Both orders list A-17, A-22, and A-31. Compare the destination.');
            return;
        }

        try {
            localStorage.setItem(discrepancyKey, 'saved');
            setDiscrepancySaved(true);
            setFeedback('');
        } catch {
            setFeedback('Could not save the finding. Try again.');
        }
    }
    return (
        <main className="desktop archive-workstation">
            <header className="workstation-header">
                <h1>Case 03 - The Duplicate Order</h1>
                <button type="button" onClick={onBack}>
                    Back to cases
                </button>
            </header>

            <div className="workstation-objective">
                <p>Find out why a second transfer order was printed.</p>
            </div>

            <div className="app-window">
                <header className="window-titlebar">
                    <h2>Lower Records Room</h2>
                </header>

                <section>
                    <details>
                        <summary>Inspect printer history</summary>
                        <article className="open-document">
                            <h3>Print job 0318</h3>
                            <p>Queued at 9:38 AM - Lower Records Room terminal</p>
                            <p>Document: Transfer order, duplicate copy</p>
                            <p>Records: {duplicateOrder.records}</p>
                            <p>Destination: {duplicateOrder.destination}</p>
                            <p>Account: Shared archive desk</p>
                        </article>
                    </details>
                    <details>
                        <summary>Inspect the original transfer order</summary>
                        <article className="open-document">
                            <h3>Original East Vault transfer - 9:27AM</h3>
                            <p>Records: {originalOrder.records}</p>
                            <p>Destination: {originalOrder.destination}</p>
                        </article>
                    </details>

                    <fieldset disabled={discrepancySaved}>
                        <legend>Which field changed on the duplicate?</legend>

                        {comparisonChoices.map((choice) => (
                            <button
                                key={choice.id}
                                type="button"
                                onClick={() => checkDiscrepancy(choice.id)}
                            >
                                {choice.label}
                            </button>
                        ))}
                    </fieldset>

                    <p role="status">
                        {discrepancySaved
                            ? 'Evidence saved: the duplicate changes the destination to North Dispatch.'
                            : feedback}
                    </p>

                    {discrepancySaved && (
                        <article className='open-document'>
                            <h3>Finding - Destination changed</h3>
                            <p>
                                The original names {originalOrder.destination}. The duplicate names{' '}
                                {duplicateOrder.destination}. The Annex receipt confirms delivery at 9:42 AM. Who printed the duplicate, and why, remains the open question.
                            </p>
                        </article>
                    )}

                </section>
            </div>
        </main >
    );
}