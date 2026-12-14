import { useState } from 'react';
import { secondCase } from './cases/secondCase';
import { loadExitGapSaved, loadPauseRequestSaved, saveExitGap, savePauseRequest, loadCardComparisonSaved, saveCardComparison, loadCorridorWitnessSaved, saveCorridorWitness, loadLiftMatchSaved, saveLiftMatch, loadCartMatchSaved, saveCartMatch, loadCaseTwoReportSubmitted, saveCaseTwoReport, } from './saveCaseTwoProgress';


type CaseTwoProps = {
    onBack: () => void;
    onComplete: () => void;
    initialView?: 'records' | 'report';
};

export default function CaseTwo({
    onBack,
    onComplete,
    initialView = 'records',
}: CaseTwoProps) {
    const [selectedInterval, setSelectedInterval] = useState<string | null>(null);
    const [exitGapSaved, setExitGapSaved] = useState(loadExitGapSaved);
    const [pauseRequestSaved, setPauseRequestSaved] = useState(loadPauseRequestSaved);
    const [cardComparisonSaved, setCardComparisonSaved] = useState(
        loadCardComparisonSaved,
    );
    const [assessmentId, setAssessmentId] = useState<string | null>(null);
    const [witnessSaved, setWitnessSaved] = useState(loadCorridorWitnessSaved);
    const [liftMatchSaved, setLiftMatchSaved] = useState(loadLiftMatchSaved);
    const [liftFeedback, setLiftFeedback] = useState('');
    const [cartMatchSaved, setCartMatchSaved] = useState(loadCartMatchSaved);
    const [cartFeedback, setCartFeedback] = useState('');
    const [reportSubmitted, setReportSubmitted] = useState(loadCaseTwoReportSubmitted,);
    const { lowerRoomInventory } = secondCase;
    const { serviceLift } = secondCase;
    const { equipmentRegister, pauseRequest, maintenanceAssessment, corridorWitness } = secondCase;


    const selectedAssessment = maintenanceAssessment.choices.find(
        (choice) => choice.id === assessmentId,
    );

    const witnessAvailable =
        witnessSaved ||
        (pauseRequestSaved && cardComparisonSaved && assessmentId === 'unverified');

    const [saveError, setSaveError] = useState('');
    const gapFound = exitGapSaved || selectedInterval === secondCase.answer;
    const [view, setView] = useState<'records' | 'evidence' | 'report'>(initialView,);
    const evidenceCount = [
        exitGapSaved,
        pauseRequestSaved,
        cardComparisonSaved,
        witnessSaved,
        liftMatchSaved,
        cartMatchSaved,
    ].filter(Boolean).length;
    const requiredEvidenceCount = 6;
    const canSubmitReport = evidenceCount === requiredEvidenceCount;

    function collectExitGap() {
        if (!gapFound || exitGapSaved) return;

        if (!saveExitGap()) {
            setSaveError('Could not save progress in this browser. Try again.');
            return;
        }

        setSaveError('');
        setExitGapSaved(true);
    }

    function collectPauseRequest() {
        if (!exitGapSaved || pauseRequestSaved) return;

        if (!savePauseRequest()) {
            setSaveError('Could not save the maintenance request. Try again.');
            return;
        }

        setSaveError('');
        setPauseRequestSaved(true);
    }

    function collectCardComparison() {
        if (!pauseRequestSaved || cardComparisonSaved) return;

        if (!saveCardComparison()) {
            setSaveError('Could not save the equipment register comparison. Try again.');
            return;
        }

        setSaveError('');
        setCardComparisonSaved(true);
    }

    function collectWitnessStatement() {
        if (!witnessAvailable || witnessSaved) return;

        if (!saveCorridorWitness()) {
            setSaveError('Could not save the witness statement. Try again.');
            return;
        }

        setSaveError('');
        setWitnessSaved(true);
    }

    function matchLiftTrip(tripId: string) {
        if (!witnessSaved || liftMatchSaved) return;

        if (tripId !== serviceLift.answer) {
            setLiftFeedback('Check both the time and the corridor Nila mentioned.');
            return;
        }

        if (!saveLiftMatch()) {
            setLiftFeedback('Could not save the lift match. Try again.');
            return;
        }

        setLiftFeedback('');
        setLiftMatchSaved(true);
    }

    function matchInventoryCart(cartId: string) {
        if (!liftMatchSaved || cartMatchSaved) return;

        if (cartId !== lowerRoomInventory.answer) {
            setCartFeedback('Compare the handle color and the time the cart arrived.');
            return;
        }
        if (!saveCartMatch()) {
            setCartFeedback('Could not save the cart match. Try again.');
            return;
        }

        setCartFeedback('');
        setCartMatchSaved(true);
    }

    function submitCaseTwoReport() {
        if (!canSubmitReport || reportSubmitted) return;

        if (!saveCaseTwoReport()) {
            setSaveError('Could not save the report. Try again.');
            return;
        }

        setSaveError('');
        setReportSubmitted(true);
        onComplete();
    }

    return (
        <main className="desktop">
            <h1>{secondCase.title}</h1>
            <button type="button" onClick={onBack}>
                Back to cases
            </button>

            <section className="case-briefing" aria-labelledby="case-two-briefing">
                <h2 id="case-two-briefing">Briefing</h2>
                <p>{secondCase.briefing}</p>
            </section>

            {saveError && <p role="alert">{saveError}</p>}

            <nav className="taskbar" aria-label="Case 02 views">
                <button
                    type="button"
                    aria-pressed={view === 'records'}
                    onClick={() => setView('records')}
                >
                    Records
                </button>

                <button
                    type="button"
                    aria-pressed={view === 'evidence'}
                    onClick={() => setView('evidence')}
                >
                    Evidence{evidenceCount > 0 ? ` (${evidenceCount})` : ''}
                </button>

                <button
                    type="button"
                    aria-pressed={view === 'report'}
                    onClick={() => setView('report')}
                >
                    Report
                </button>
            </nav>

            <div className="app-window" hidden={view !== 'records'}>
                <header className="window-titlebar">
                    <h2>East Vault records</h2>
                </header>

                <section>
                    <h3>Exit log</h3>
                    <ol>
                        {secondCase.exitLog.map((entry) => (
                            <li key={entry}>{entry}</li>
                        ))}
                    </ol>

                    <details>
                        <summary>Read maintenance note</summary>
                        <p>{secondCase.maintenanceNote}</p>
                    </details>

                    <fieldset disabled={gapFound}>
                        <legend>Which interval should you flag?</legend>

                        {secondCase.intervals.map((interval) => (
                            <button
                                key={interval}
                                type="button"
                                onClick={() => setSelectedInterval(interval)}
                            >
                                {interval}
                            </button>
                        ))}
                    </fieldset>

                    <p role="status">
                        {gapFound
                            ? secondCase.finding
                            : selectedInterval
                                ? 'Compare when the recorder paused and when it resumed.'
                                : ''}
                    </p>

                    {gapFound && (
                        <button
                            type="button"
                            disabled={exitGapSaved}
                            onClick={collectExitGap}
                        >
                            {exitGapSaved ? 'Evidence saved' : 'Save as evidence'}
                        </button>
                    )}

                    {exitGapSaved && (
                        <button type="button" onClick={() => setView('evidence')}>
                            Review collected evidence
                        </button>
                    )}

                    {exitGapSaved && (
                        <details>
                            <summary>Open maintenance request {pauseRequest.ticket}</summary>
                            <dl>
                                <dt>Submitted by</dt>
                                <dd>{pauseRequest.submittedBy}</dd>
                                <dt>Approved by</dt>
                                <dd>{pauseRequest.approvedBy}</dd>
                                <dt>Reason</dt>
                                <dd>{pauseRequest.reason}</dd>
                                <dt>Scheduled window</dt>
                                <dd>{pauseRequest.scheduledWindow}</dd>
                            </dl>
                            <button
                                type="button"
                                disabled={pauseRequestSaved}
                                onClick={collectPauseRequest}
                            >
                                {pauseRequestSaved ? 'Evidence saved' : 'Save request as evidence'}
                            </button>
                        </details>
                    )}

                    {pauseRequestSaved && (
                        <details>
                            <summary>Compare the equipment register</summary>
                            <ul>
                                <li>{equipmentRegister.beforePause}</li>
                                <li>{equipmentRegister.afterPause}</li>
                            </ul>

                            <button
                                type="button"
                                disabled={cardComparisonSaved}
                                onClick={collectCardComparison}
                            >
                                {cardComparisonSaved ? 'Evidence saved' : 'Flag the matching serials'}
                            </button>
                        </details>
                    )}

                    {witnessSaved && (
                        <details>
                            <summary>Open the service lift log</summary>

                            <fieldset disabled={liftMatchSaved}>
                                <legend>{serviceLift.question}</legend>

                                <ul>
                                    {serviceLift.trips.map((trip) => (
                                        <li key={trip.id}>
                                            <button type="button" onClick={() => matchLiftTrip(trip.id)}>
                                                {trip.label}
                                            </button>
                                        </li>

                                    ))}
                                </ul>
                            </fieldset>

                            <p role="status">{liftMatchSaved ? 'Evidence saved.' : liftFeedback}</p>
                        </details>
                    )}

                    {liftMatchSaved && (
                        <details>
                            <summary>Open the Lower Records Room inventory</summary>

                            <fieldset disabled={cartMatchSaved}>
                                <legend>{lowerRoomInventory.question}</legend>

                                <ul>
                                    {lowerRoomInventory.entries.map((entry) => (
                                        <li key={entry.id}>
                                            <button type="button" onClick={() => matchInventoryCart(entry.id)}>
                                                {entry.label}
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </fieldset>

                            <p role="status">{cartMatchSaved ? 'Evidence saved.' : cartFeedback}</p>
                        </details>
                    )}
                </section>
            </div>
            <section
                className="case-briefing"
                aria-labelledby="case-two-evidence"
                hidden={view !== 'evidence'}
            >
                <h2 id="case-two-evidence">Evidence ({evidenceCount})</h2>

                {exitGapSaved ? (
                    <article>
                        <h3>Exit recording gap</h3>
                        <p>Flagged interval: {secondCase.answer}</p>
                        <p>{secondCase.finding}</p>
                    </article>
                ) : (
                    <p>No evidence collected yet.</p>
                )}
                {pauseRequestSaved && (
                    <article>
                        <h3>Maintenance request {pauseRequest.ticket}</h3>
                        <p>{pauseRequest.finding}</p>
                    </article>
                )}

                {cardComparisonSaved && (
                    <article>
                        <h3>Storage card comparison</h3>
                        <p>{equipmentRegister.finding}</p>
                    </article>
                )}

                {pauseRequestSaved && cardComparisonSaved && (
                    <fieldset>
                        <legend>{maintenanceAssessment.question}</legend>

                        {maintenanceAssessment.choices.map((choice) => (
                            <div key={choice.id}>
                                <label>
                                    <input
                                        type="radio"
                                        name="maintenance-assessment"
                                        value={choice.id}
                                        checked={assessmentId === choice.id}
                                        onChange={() => setAssessmentId(choice.id)}
                                    />
                                    {choice.label}
                                </label>
                            </div>
                        ))}

                        <p role="status">{selectedAssessment?.feedback}</p>
                    </fieldset>
                )}

                {witnessAvailable && (
                    <article>
                        <h3>Corridor witness . {corridorWitness.name}</h3>
                        <p>{corridorWitness.role}</p>
                        <blockquote>{corridorWitness.statement}</blockquote>

                        <button
                            type="button"
                            disabled={witnessSaved}
                            onClick={collectWitnessStatement}
                        >
                            {witnessSaved ? 'Evidence saved' : 'Save witness statement'}
                        </button>

                        {witnessSaved && <p>{corridorWitness.finding}</p>}
                    </article>
                )}

                {liftMatchSaved && (
                    <article>
                        <h3>Service Lift Route</h3>
                        <p>{serviceLift.finding}</p>
                    </article>
                )}

                {cartMatchSaved && (
                    <article>
                        <h3>Lower Records Room inventory</h3>
                        <p>{lowerRoomInventory.finding}</p>
                    </article>
                )}

                {canSubmitReport && !reportSubmitted && (
                    <button type="button" onClick={() => setView('report')}>
                        Open case report
                    </button>
                )}
            </section>

            <section
                className="evidence-inspector"
                aria-labelledby="case-two-report"
                hidden={view !== 'report'}
            >
                <h3 id="case-two-report">Case report</h3>

                {!canSubmitReport && (
                    <p>Collect all six findings to submit the report ({evidenceCount}/6).</p>
                )}

                {canSubmitReport && !reportSubmitted && (
                    <button type="button" onClick={submitCaseTwoReport}>
                        Submit Case 02 report
                    </button>
                )}

                {canSubmitReport && reportSubmitted && (
                    <div role="status">
                        <h4>{secondCase.report.heading}</h4>
                        <p>{secondCase.report.route}</p>
                        <p>{secondCase.report.maintenance}</p>
                        <p>{secondCase.report.unresolved}</p>
                    </div>
                )}
            </section>
        </main>
    );
}