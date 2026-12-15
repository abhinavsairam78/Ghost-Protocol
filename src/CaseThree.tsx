import { useState } from 'react';
import {
    caseThreeReportKey,
    loadCaseThreeReportSubmitted,
} from './saveCaseThreeProgress';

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

const reviewSlipFindingKey = 'ghost-protocol:case-three:review-slip:v1';

const noteFindingKey = 'ghost-protocol:case-three:note-finding:v1';

const ledgerFindingKey = 'ghost-protocol:case-three:ledger-finding:v1';

const catalogueLedger = {
    entries: [
        '10:12 AM - S. Mehta, Records Review. Returned a reference folder.',
        '10:19 AM - Asha Menon, East Vault archivist. Staff ID checked by the room clerk.',
        '10:26 AM - Nila Rao, Internal Logistics. Collected the outgoing mail tray.',
    ],
    choices: [
        { id: 'note-author', label: 'The ledger proves Asha wrote the note.' },
        { id: 'confirmed-entry', label: 'The clerk recorded Asha entering at 10:19 AM.' },
        { id: 'still-there', label: 'The ledger proves Asha is still in the room.' },
    ],
    finding: 'The clerk verified Asha Menon\'s staff ID at 10:19 AM in the old catalogue room. This is the latest confirmed sighting. The ledger records entry and leaves her departure and the note\'s authorship open.',
};

const noteScan = {
    reference: 'RR-042-A',
    text: 'If youre looking for me, check the old catalogue room after 10:15. Ask for the handwritten access ledger. Keep these copies with the normal intake paperwork. -A.',
    choices: [
        {
            id: 'annex',
            label: 'Check the Restoration Annex delivery desk at 9:42 AM.',
        },
        {
            id: 'catalogue-room',
            label: 'Check the old catalogue rooms access ledger after 10:15 AM.',
        },
        {
            id: 'dispatch',
            label: 'Check North Dispatch for the original records.',
        },
    ],
    finding: 'The note points to the old catalogue rooms handwritten access ledger after 10:15 AM. It is signed only "A." The ledger may help establish who was there.',
};

const reviewSlip = {
    entries: [
        'RR-042 - Linked to print job 0318.',
        '9:58 AM - Reviewer S. Mehta opened the sealed envelope for inspection.',
        'Contents logged: Three photocopies, A-17, A-22, and A-31, plus one folded handwritten note.',
        'Disposition: Contents returned to the envelope. Replacement seal unavailable.',
        'Attachment reference: RR-042-A Handwritten note scan.',
    ],
    choices: [
        { id: 'inspection', label: 'The reviewer opened the envelope during the inspection.' },
        { id: 'courier', label: 'Nila opened the envelope before reaching Records Review.' },
        { id: 'originals', label: 'The envelope held the three original records.' },
    ],
    finding: 'RR-042 records S. Mehta opening the envelope at 9:58 AM and returning it without a replacement seal. The reviewer logged three photocopies and a folded note. The note scan is filed as RR-042-A.',
};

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
    onComplete: () => void;
    onReadBriefing: () => void;
    initialView?: 'investigation' | 'report';
};

export default function CaseThree({
    onBack,
    onComplete,
    onReadBriefing,
    initialView = 'investigation',
}: CaseThreeProps) {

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

    const [reviewSlipSaved, setReviewSlipSaved] = useState(() => {
        try {
            return localStorage.getItem(reviewSlipFindingKey) === 'saved';
        } catch {
            return false;
        }
    });
    const [reviewSlipFeedback, setReviewSlipFeedback] = useState('');

    const [noteFindingSaved, setNoteFindingSaved] = useState(() => {
        try {
            return localStorage.getItem(noteFindingKey) === 'saved';
        } catch {
            return false;
        }
    });

    const [noteFeedback, setNoteFeedback] = useState('');

    const [ledgerFindingSaved, setLedgerFindingSaved] = useState(() => {
        try {
            return localStorage.getItem(ledgerFindingKey) === 'saved';
        } catch {
            return false;
        }
    });

    const [ledgerFeedback, setLedgerFeedback] = useState('');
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

    const [reportSubmitted, setReportSubmitted] = useState(
        loadCaseThreeReportSubmitted,
    );
    const [view, setView] = useState(initialView);

    const [reportError, setReportError] = useState('');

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

    function checkReviewSlip(choiceId: string) {
        if (!routeFindingSaved || reviewSlipSaved) return;

        if (choiceId !== 'inspection') {
            setReviewSlipFeedback(
                choiceId === 'courier'
                    ? 'Check who the slip says opened the envelope at 9:58 AM.'
                    : 'Check the contents entry. The reviewer describes the three documents as photocopies.',
            );
            return;
        }

        try {
            localStorage.setItem(reviewSlipFindingKey, 'saved');
            setReviewSlipSaved(true);
            setReviewSlipFeedback('');
        } catch {
            setReviewSlipFeedback('Could not save the review finding. Try again');
        }
    }

    function checkNoteFinding(choiceId: string) {
        if (!reviewSlipSaved || noteFindingSaved) return;

        if (choiceId !== 'catalogue-room') {
            setNoteFeedback('Read the note again. It names a room, a time, and a ledger.');
            return;
        }

        try {
            localStorage.setItem(noteFindingKey, 'saved');
            setNoteFindingSaved(true);
            setNoteFeedback('');
        } catch {
            setNoteFeedback('Could not save the note finding. Try again.');
        }
    }

    function checkLedgerFinding(choiceId: string) {
        if (!noteFindingSaved || ledgerFindingSaved) return;

        if (choiceId !== 'confirmed-entry') {
            setLedgerFeedback(
                choiceId === 'note-author'
                    ? 'The clerk verified who entered. The note is signed only "A."'
                    : 'The ledger records when Asha entered. Look for a departure entry.',
            );
            return;
        }

        try {
            localStorage.setItem(ledgerFindingKey, 'saved');
            setLedgerFindingSaved(true);
            setLedgerFeedback('');
        } catch {
            setLedgerFeedback('Could not save the ledger finding. Try again.');
        }
    }

    function submitCaseThreeReport() {
        if (!ledgerFindingSaved || reportSubmitted) return;

        try {
            localStorage.setItem(caseThreeReportKey, 'submitted');
            setReportSubmitted(true);
            onComplete();
            setReportError('');
        } catch {
            setReportError('Could not save the report. Try submitting again.');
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

            <div className="app-window" hidden={view === 'report'}>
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

                    {routeFindingSaved && (
                        <>
                            <details>
                                <summary>Recover review slip RR-042</summary>
                                <ul>
                                    {reviewSlip.entries.map((entry) => (
                                        <li key={entry}>{entry}</li>
                                    ))}
                                </ul>

                                <fieldset disabled={reviewSlipSaved}>
                                    <legend>What accounts for the broken seal?</legend>

                                    {reviewSlip.choices.map((choices) => (
                                        <div key={choices.id}>
                                            <button type="button" onClick={() => checkReviewSlip(choices.id)}>
                                                {choices.label}
                                            </button>
                                        </div>
                                    ))}
                                </fieldset>

                                <p role="status">
                                    {reviewSlipSaved ? 'Review finding saved.' : reviewSlipFeedback}
                                </p>
                            </details>

                            {reviewSlipSaved && (
                                <article className="open-document">
                                    <h3>Finding - The envelope was opened for inspection</h3>
                                    <p>{reviewSlip.finding}</p>
                                </article>
                            )}
                        </>
                    )}

                    {reviewSlipSaved && (
                        <>
                            <details>
                                <summary>Open handwritten note scan {noteScan.reference}</summary>
                                <blockquote>{noteScan.text}</blockquote>

                                <fieldset disabled={noteFindingSaved}>
                                    <legend>Where does the note direct you next?</legend>

                                    {noteScan.choices.map((choice) => (
                                        <div key={choice.id}>
                                            <button type="button" onClick={() => checkNoteFinding(choice.id)}>
                                                {choice.label}
                                            </button>
                                        </div>
                                    ))}
                                </fieldset>

                                <p role="status">
                                    {noteFindingSaved ? 'Note finding saved.' : noteFeedback}
                                </p>
                            </details>

                            {noteFindingSaved && (
                                <article className="open-document">
                                    <h3>Finding - Old catalogue room lead</h3>
                                    <p>{noteScan.finding}</p>
                                </article>
                            )}

                        </>
                    )}

                    {noteFindingSaved && (
                        <>
                            <details>
                                <summary>Inspect the handwritten access ledger</summary>
                                <ol>
                                    {catalogueLedger.entries.map((entry) => (
                                        <li key={entry}>{entry}</li>
                                    ))}
                                </ol>

                                <fieldset disabled={ledgerFindingSaved}>
                                    <legend>What does the clerk&apos;s entry establish?</legend>

                                    {catalogueLedger.choices.map((choice) => (
                                        <div key={choice.id}>
                                            <button
                                                type="button"
                                                onClick={() => checkLedgerFinding(choice.id)}
                                            >
                                                {choice.label}
                                            </button>
                                        </div>
                                    ))}
                                </fieldset>

                                <p role="status">
                                    {ledgerFindingSaved ? 'Ledger finding saved.' : ledgerFeedback}
                                </p>
                            </details>

                            {ledgerFindingSaved && (
                                <article className="open-document">
                                    <h3>Finding - Archivist sighted at 10:19 AM</h3>
                                    <p>{catalogueLedger.finding}</p>
                                </article>
                            )}
                        </>
                    )}

                </section>
            </div>

            {ledgerFindingSaved && (
                <section className="evidence-inspector" aria-labelledby="case-three-report">
                    <h2 id="case-three-report">Case report</h2>

                    {reportSubmitted ? (
                        <div role="status">
                            <h3>Case 03 complete</h3>

                            <dl>
                                <dt>Original records</dt>
                                <dd>
                                    The Restoration Annex receipt records the delivery of A-17, A-22, and A-31 at 9:42 AM.
                                </dd>

                                <dt>Duplicate order</dt>
                                <dd>
                                    North Dispatch received a sealed envelope linked to print job 0318. Review slip RR-042 records S. Mehta opening it at 9:58 AM and finding three photocopies and a folded note.
                                </dd>

                                <dt>Last confirmed sighting</dt>
                                <dd>
                                    The old catalogue room clerk checked Asha Menon&apos;s staff ID at 10:19 AM.
                                </dd>

                                <dt>Open question</dt>
                                <dd>The note is signed only &quot;A.&quot; Its author and Asha&apos;s movements after the ledger entry remain unverified.</dd>
                            </dl>

                            {view === 'report' && (
                                <button type="button" onClick={() => setView('investigation')}>
                                    Review investigation
                                </button>
                            )}

                            <button type="button" onClick={onReadBriefing}>
                                Read final briefing
                            </button>

                            <button type="button" onClick={onBack}>
                                Back to cases
                            </button>
                        </div>
                    ) : (
                        <button type="button" onClick={submitCaseThreeReport}>
                            Submit Case 03 report
                        </button>
                    )}

                    {reportError && <p role="alert">{reportError}</p>}
                </section>
            )}
        </main>
    );
}