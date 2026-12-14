import { useState } from 'react';

const discrepancyKey = 'ghost-protocol:case-three:order-discrepancy:v1';

const bookingMatchKey = 'ghost-protocol:case-three:booking-match:v1';

const deskBookings = [
    { id: 'mira', name: 'Mira Sen', window: '9:20-9:30 AM' },
    { id: 'Ishan', name: 'Ishan Rao', window: '9:30-9:40 AM' },
    { id: 'leena', name: 'Leena Shah', window: '9:40-9:50 AM' },
] as const;

const matchingBookingId = 'Ishan';

const signInFindingKey = 'ghost-protocol:case-three:sign-in-finding:v1';

const dispatchFindingKey = 'ghost-protocol:case-three:dispatch-finding:v1';

const custodyFindingKey = 'ghost-protocol:case-three:custody-finding:v1';

const routeFindingKey = 'ghost-protocol:case-three:route-finding:v1';

const reviewRecords = {
    statement:
        'I took the envelope to Records Review. I handed it over at the counter, waited outside, and took it back to North Dispatch when they called me.',
    entries: [
        '9:56 AM - Temporary intake. Job 0318 envelope received from Nila Rao.',
        '10:03 AM - Envelope released back to Nila Rao.',
        'Review slip: RR-042. No seal condition recorded.',
    ],
    choices: [
        { id: 'review-stop', label: 'The envelope passed through Records Review.' },
        { id: 'opened-at-review', label: 'The register proves the seal was broken at Records Review.' },
        { id: 'no-handoff', label: 'The envelope stayed with Nila throughout the gap.' },
    ],
    finding:
        'Records Review logged the envelope from 9:56 to 10:03 AM. That corroborates Nila\'s account of the stop. The register does not say when the seal broke. Review slip RR-042 is the next lead.',
};

const custodyRegister = {
    entries: [
        '9:46 AM - North Dispatch intake. Job 0318 envelope received. Seal intact.',
        '9:51 AM - Released to Nila Rao for internal routing. Seal intact.',
        '10:08 AM - Returned by Nila Rao. Seal broken. Contents not inventoried.',
    ],
    choices: [
        { id: 'sealed-at-return', label: 'The envelope was still sealed when it returned.' },
        { id: 'opened-by-nila', label: 'The register identifies Nila as the person who opened it.' },
        { id: 'seal-changed', label: 'The seal was broken between pickup and return.' },
    ],
};

const dispatchRecords = {
    statement: 'I printed job 0318 for a sealed envelope of copies. North Dispatch was supposed to hold the envelope. The originals were still due at the Restoration Annex.',
    log: [
        '9:46 AM - North Dispatch received one sealed envelope.',
        'Reference: Print job 0318.',
        'Contents: Not inspected at intake.',
    ],
    choices: [
        { id: 'envelope', label: 'North Dispatch received a sealed envelope linked to job 0318.' },
        { id: 'copies', label: 'The intake clerk verified that the envelope contained copies.' },
        { id: 'originals', label: 'The three original records were delivered to North Dispatch.' },
    ],
};

const workstationRecords = {
    ishanStatement:
        'I had the desk booked from 9:30 to 9:40. Facilities called me back to the East Vault, so I didnt sign in until 9:41.',
    signIns: [
        '9:34 AM - Leena Shah signed in at the workstation.',
        '9:40 AM - Leena Shah signed out.',
        '9:41 AM - Ishan Rao signed in.',
    ],
    choices: [
        { id: 'ishan', label: 'Ishan signed in before the job was queued.' },
        { id: 'leena-printed', label: 'The log proves Leena queued the job.' },
        { id: 'leena-signed-in', label: 'Leenas session was active when the job was queued.' },
    ],
};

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

    const [bookingMatchSaved, setBookingMatchSaved] = useState(() => {
        try {
            return localStorage.getItem(bookingMatchKey) === 'saved';
        } catch {
            return false;
        }
    });
    const [bookingFeedback, setBookingFeedback] = useState('');

    const [signInFindingSaved, setSignInFindingSaved] = useState(() => {
        try {
            return localStorage.getItem(signInFindingKey) === 'saved';
        } catch {
            return false;
        }
    });

    const [signInFeedback, setSignInFeedback] = useState('');

    const [dispatchFindingSaved, setDispatchFindingSaved] = useState(() => {
        try {
            return localStorage.getItem(dispatchFindingKey) === 'saved';
        } catch {
            return false;
        }
    });


    const [dispatchFeedback, setDispatchFeedback] = useState('');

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

    const [custodyFindingSaved, setCustodyFindingSaved] = useState(() => {
        try {
            return localStorage.getItem(custodyFindingKey) === 'saved';
        } catch {
            return false;
        }
    });
    const [custodyFeedback, setCustodyFeedback] = useState('');

    const [routeFindingSaved, setRouteFindingSaved] = useState(() => {
        try {
            return localStorage.getItem(routeFindingKey) === 'saved';
        } catch {
            return false;
        }
    });

    const [routeFeedback, setRouteFeedback] = useState('');

    function checkBooking(bookingId: string) {
        if (!discrepancySaved || bookingMatchSaved) return;

        if (bookingId !== matchingBookingId) {
            setBookingFeedback('Check which booking covers 9:38 AM.');
            return;
        }

        try {
            localStorage.setItem(bookingMatchKey, 'saved');
            setBookingMatchSaved(true);
            setBookingFeedback('');
        } catch {
            setBookingFeedback('Could not save the booking match. Try again.');
        }
    }
    function checkWorkstationFinding(choiceId: string) {
        if (!bookingMatchSaved || signInFindingSaved) return;

        if (choiceId === 'ishan') {
            setSignInFeedback('Ishan signed in at 9:41 AM. The job was queued at 9:38 AM.');
            return;
        }

        if (choiceId !== 'leena-signed-in') {
            setSignInFeedback(
                'The sign-in log identifies the active session. The print history lists only the shared account.',
            );
            return;
        }

        try {
            localStorage.setItem(signInFindingKey, 'saved');
            setSignInFindingSaved(true);
            setSignInFeedback('');
        } catch {
            setSignInFeedback('Could not save the finding. Try again');
        }
    }

    function checkDispatchFinding(choiceId: string) {
        if (!signInFindingSaved || dispatchFindingSaved) return;

        if (choiceId !== 'envelope') {
            setDispatchFeedback(
                choiceId === 'copies'
                    ? 'Leena describes the contents. Check what the intake clerk actually inspected.'
                    : 'The Annex receipt records the originals arriving there. Check what North Dispatch logged.',
            );
            return;
        }

        try {
            localStorage.setItem(dispatchFindingKey, 'saved');
            setDispatchFindingSaved(true);
            setDispatchFeedback('');
        } catch {
            setDispatchFeedback('Could not save the dispatch finding. Try again.');
        }
    }

    function checkCustodyFinding(choiceId: string) {
        if (!dispatchFindingSaved || custodyFindingSaved) return;

        if (choiceId !== 'seal-changed') {
            setCustodyFeedback(
                choiceId === 'sealed-at-return'
                    ? 'Compare the seal condition at 9:51 AM and 10:08 AM.'
                    : 'The signature record who collected and returned the envelope. Look for an entry that records who opened it.',
            );
            return;
        }

        try {
            localStorage.setItem(custodyFindingKey, 'saved');
            setCustodyFindingSaved(true);
            setCustodyFeedback('');
        } catch {
            setCustodyFeedback('Could not save the custody finding. Try again.');
        }
    }

    function checkRouteFinding(choiceId: string) {
        if (!custodyFindingSaved || routeFindingSaved) return;

        if (choiceId !== 'review-stop') {
            setRouteFeedback(
                choiceId === 'opened-at-review'
                    ? 'The register records arrival and release times. Check whether it records the condition of the seal.'
                    : 'Compare the temporary intake and release entries. Records Review held the envelope between those times.',
            );
            return;
        }

        try {
            localStorage.setItem(routeFindingKey, 'saved');
            setRouteFindingSaved(true);
            setRouteFeedback('');
        } catch {
            setRouteFeedback('Could not save the route finding. Try again.');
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

                    {discrepancySaved && (
                        <details>
                            <summary>Inspect the Lower Records Room desk booking</summary>

                            <fieldset disabled={bookingMatchSaved}>
                                <legend>Who had the desk booked when print job 0318 was Queued?</legend>

                                {deskBookings.map((booking) => (
                                    <div key={booking.id}>
                                        <button type="button" onClick={() => checkBooking(booking.id)}>
                                            {booking.window} . {booking.name}
                                        </button>
                                    </div>
                                ))}
                            </fieldset>

                            <p role="status">
                                {bookingMatchSaved
                                    ? 'Evidence Saved: Ishan Rao had the 9:30-9:40 AM booking.'
                                    : bookingFeedback}
                            </p>
                        </details>
                    )}

                    {bookingMatchSaved && (
                        <article className="open-document">
                            <h3>Finding - Desk booking match</h3>
                            <p>
                                Print job 0318 was queued at 9:38 AM during Ishan Rao's scheduled booking. The job was submitted under the shared archive desk account, so the operator's identity is still unverified.
                            </p>
                        </article>
                    )}

                    {bookingMatchSaved && (
                        <>
                            <details>
                                <summary>Ask Ishan about the booking</summary>
                                <blockquote>{workstationRecords.ishanStatement}</blockquote>
                            </details>

                            <details>
                                <summary>Inspect workstation sign-ins</summary>
                                <ul>
                                    {workstationRecords.signIns.map((entry) => (
                                        <li key={entry}>{entry}</li>
                                    ))}
                                </ul>
                            </details>

                            <fieldset disabled={signInFindingSaved}>
                                <legend>What does the log establish about job 0318?</legend>

                                {workstationRecords.choices.map((choices) => (
                                    <div key={choices.id}>
                                        <button
                                            type="button"
                                            onClick={() => checkWorkstationFinding(choices.id)}
                                        >
                                            {choices.label}
                                        </button>
                                    </div>
                                ))}
                            </fieldset>

                            <p role="status">{signInFeedback}</p>

                            {signInFindingSaved && (
                                <article className="open-document">
                                    <h3>Finding - Active workstation session</h3>
                                    <p>
                                        Leena's session was active from 9:34 to 9:40 AM, covering the 9:38 AM print job. Ishan signed in at 9:41 AM. The print record leaves the operators identity unresolved.
                                    </p>
                                </article>
                            )}
                        </>
                    )}

                    {signInFindingSaved && (
                        <>
                            <details>
                                <summary>Ask Leena about print job 0318</summary>
                                <blockquote>{dispatchRecords.statement}</blockquote>
                            </details>

                            <details>
                                <summary>Inspect the North Dispatch intake log</summary>
                                <ul>
                                    {dispatchRecords.log.map((entry) => (
                                        <li key={entry}>{entry}</li>
                                    ))}
                                </ul>
                            </details>

                            <fieldset disabled={dispatchFindingSaved}>
                                <legend>What does the North Dispatch log confirm?</legend>

                                {dispatchRecords.choices.map((choice) => (
                                    <div key={choice.id}>
                                        <button
                                            type="button"
                                            onClick={() => checkDispatchFinding(choice.id)}
                                        >
                                            {choice.label}
                                        </button>
                                    </div>
                                ))}
                            </fieldset>

                            <p role="status">
                                {dispatchFindingSaved ? 'Dispatch finding saved.' : dispatchFeedback}
                            </p>

                            {dispatchFindingSaved && (
                                <article className="open-document">
                                    <h3>Finding - Sealed envelope received</h3>
                                    <p>
                                        North Dispatch received a sealed envelope linked to job 0318 at 9:46 AM. Leena says it held copies. The intake clerk recorded the envelope without inspecting its contents.
                                    </p>
                                </article>
                            )}
                        </>
                    )}

                    {dispatchFindingSaved && (
                        <>
                            <details>
                                <summary>Inspect the envelope custody register</summary>

                                <ol>
                                    {custodyRegister.entries.map((entry) => (
                                        <li key={entry}>{entry}</li>
                                    ))}
                                </ol>

                                <fieldset disabled={custodyFindingSaved}>
                                    <legend>What changed while the envelope was out of dispatch?</legend>

                                    {custodyRegister.choices.map((choice) => (
                                        <div key={choice.id}>
                                            <button
                                                type="button"
                                                onClick={() => checkCustodyFinding(choice.id)}
                                            >
                                                {choice.label}
                                            </button>
                                        </div>
                                    ))}
                                </fieldset>

                                <p role="status">
                                    {custodyFindingSaved ? 'Custody finding saved.' : custodyFeedback}
                                </p>
                            </details>

                            {custodyFindingSaved && (
                                <article className="open-document">
                                    <h3>Finding - Seal broken during the custody gap</h3>
                                    <p> Nila collected the envelope at 9:51 AM and returned it at 10:08 AM. The seal was intact at pickup and broken at return. The register leaves who broke the seal and what was inside unresolved.
                                    </p>
                                </article>
                            )}
                        </>
                    )}

                    {custodyFindingSaved && (
                        <>
                            <details>
                                <summary>Ask Nila where she took the envelope</summary>
                                <blockquote>{reviewRecords.statement}</blockquote>
                            </details>

                            <details>
                                <summary>Inspect the Records Review desk register</summary>
                                <ol>
                                    {reviewRecords.entries.map((entry) => (
                                        <li key={entry}>{entry}</li>
                                    ))}
                                </ol>


                                <fieldset disabled={routeFindingSaved}>
                                    <legend>What does the desk register corroborate?</legend>

                                    {reviewRecords.choices.map((choice) => (
                                        <div key={choice.id}>
                                            <button
                                                type="button"
                                                onClick={() => checkRouteFinding(choice.id)}
                                            >
                                                {choice.label}
                                            </button>
                                        </div>
                                    ))}
                                </fieldset>

                                <p role="status">
                                    {routeFindingSaved ? 'Route finding saved.' : routeFeedback}
                                </p>
                            </details>

                            {routeFindingSaved && (
                                <article className="open-document">
                                    <h3>Finding - Records Review handoff</h3>
                                    <p>{reviewRecords.finding}</p>
                                </article>
                            )}
                        </>
                    )}

                </section>
            </div>
        </main >
    );
}