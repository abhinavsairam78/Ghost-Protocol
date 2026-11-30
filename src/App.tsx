import { useEffect, useState } from 'react';
import { loadProgress, saveProgress, type ReportEnding } from './saveProgress';
import { firstCase } from './cases/firstCase';
import './App.css';
import CaseTwo from './CaseTwo';

type DesktopApp = 'files' | 'messages' | 'calendar' | 'evidence';
type Screen = 'cases' | 'case-one' | 'case-two';
const appTitles: Record<DesktopApp, string> = {
  files: 'Files',
  messages: 'Messages',
  calendar: 'Calendar',
  evidence: 'Evidence',
};

export default function App() {
  const [activeApp, setActiveApp] = useState<DesktopApp>('files');
  const [initialProgress] = useState(loadProgress);
  const [screen, setScreen] = useState<Screen>('cases');

  const [caseOneCompleted, setCaseOneCompleted] = useState(
    initialProgress.caseOneCompleted ??
    (initialProgress.reportEnding === 'supported' &&
      initialProgress.includeRevision === true &&
      initialProgress.includeDraft === true &&
      initialProgress.includeVaultLog === true &&
      initialProgress.includeAnnexReceipt === true &&
      initialProgress.includeAnnexSignIn === true),
  );

  const [openedDocumentId, setOpenedDocumentId] = useState<string | null>(
    initialProgress.openedDocumentId ?? null,
  );
  const [selectedDocumentId, setSelectedDocumentId] = useState<string | null>(
    initialProgress.openedDocumentId ?? null,
  );
  const [savedEvidenceIds, setSavedEvidenceIds] = useState(
    initialProgress.savedEvidenceIds ?? [],
  );
  const [catalogueFeedback, setCatalogueFeedback] = useState('');
  const [courierFeedback, setCourierFeedback] = useState('');
  const [testedTheoryId, setTestedTheoryId] = useState(
    initialProgress.testedTheoryId ?? null,
  );
  const [includeRevision, setIncludeRevision] = useState(
    initialProgress.includeRevision ?? false,
  );
  const [includeDraft, setIncludeDraft] = useState(
    initialProgress.includeDraft ?? false,
  );
  const [includeVaultLog, setIncludeVaultLog] = useState(
    initialProgress.includeVaultLog ?? false,
  );
  const [includeAnnexReceipt, setIncludeAnnexReceipt] = useState(
    initialProgress.includeAnnexReceipt ?? false,
  );
  const [includeAnnexSignIn, setIncludeAnnexSignIn] = useState(
    initialProgress.includeAnnexSignIn ?? false,
  );
  const [reportEnding, setReportEnding] = useState<ReportEnding | null>(
    initialProgress.reportEnding ?? null,
  );

  useEffect(() => {
    saveProgress({
      openedDocumentId,
      savedEvidenceIds,
      testedTheoryId,
      includeRevision,
      includeDraft,
      reportEnding,
      includeVaultLog,
      includeAnnexReceipt,
      includeAnnexSignIn,
      caseOneCompleted,
    });
  }, [
    openedDocumentId,
    savedEvidenceIds,
    testedTheoryId,
    includeRevision,
    includeDraft,
    reportEnding,
    includeVaultLog,
    includeAnnexReceipt,
    includeAnnexSignIn,
    caseOneCompleted,
  ]);

  const { document: caseDocument, message, meeting, theories, recoveredDraft, endings, briefing, archiveDocuments, catalogueCheck, vaultLog, annexReply, courierRoster, courierStatement, annexSignIn, } = firstCase;

  function openDocument(id: string) {
    setSelectedDocumentId(id);

    if (id === caseDocument.id) {
      setOpenedDocumentId(id);
    }
  }
  const revisionSaved = savedEvidenceIds.includes(meeting.revisionId);
  const draftSaved = savedEvidenceIds.includes(recoveredDraft.id);
  const catalogueEvidenceSaved = savedEvidenceIds.includes(catalogueCheck.id);
  const vaultLogSaved = savedEvidenceIds.includes(vaultLog.id);
  const annexReplySaved = savedEvidenceIds.includes(annexReply.id);
  const courierMatchSaved = savedEvidenceIds.includes(courierRoster.id);
  const courierStatementSaved = savedEvidenceIds.includes(courierStatement.id);
  const annexSignInSaved = savedEvidenceIds.includes(annexSignIn.id);
  const reportAttachments = [
    {
      id: meeting.revisionId,
      label: 'Calendar revision',
      saved: revisionSaved,
      checked: includeRevision,
      setChecked: setIncludeRevision,
    },
    {
      id: recoveredDraft.id,
      label: 'Recovered draft',
      saved: draftSaved,
      checked: includeDraft,
      setChecked: setIncludeDraft,
    },
    {
      id: vaultLog.id,
      label: 'East Vault transfer log',
      saved: vaultLogSaved,
      checked: includeVaultLog,
      setChecked: setIncludeVaultLog,
    },
    {
      id: annexReply.id,
      label: 'Restoration Annex receipt',
      saved: annexReplySaved,
      checked: includeAnnexReceipt,
      setChecked: setIncludeAnnexReceipt,
    },
    {
      id: annexSignIn.id,
      label: 'Annex sign-in sheet',
      saved: annexSignInSaved,
      checked: includeAnnexSignIn,
      setChecked: setIncludeAnnexSignIn,
    },
  ];
  const reportComplete =
    reportEnding === 'supported' &&
    reportAttachments.every(({ saved, checked }) => saved && checked);

  const archiveFiles = [caseDocument, ...archiveDocuments];
  if (catalogueEvidenceSaved) {
    archiveFiles.push(vaultLog);
  }

  if (annexReplySaved) {
    archiveFiles.push(courierRoster);
  }

  if (courierStatementSaved) {
    archiveFiles.push(annexSignIn);
  }

  const selectedDocument = archiveFiles.find(
    (file) => file.id === selectedDocumentId,
  )

  const testedTheory = theories.find((theory) => theory.id === testedTheoryId);
  function saveEvidence(id: string) {
    setSavedEvidenceIds((ids) => (ids.includes(id) ? ids : [...ids, id]));
  }
  function restartCase() {
    const confirmed = window.confirm(
      'Restart this case? Your collected evidence and report will be cleared.',
    );
    if (!confirmed) return;

    setActiveApp('files');
    setOpenedDocumentId(null);
    setSelectedDocumentId(null);
    setSavedEvidenceIds([]);
    setCatalogueFeedback('');
    setCourierFeedback('');
    setTestedTheoryId(null);
    setIncludeRevision(false);
    setIncludeDraft(false);
    setIncludeVaultLog(false);
    setReportEnding(null);
    setIncludeAnnexReceipt(false);
    setIncludeAnnexSignIn(false);
  }
  const messageUnlocked = openedDocumentId === message.unlockAfterOpening;
  const messageCount = Number(messageUnlocked) + Number(revisionSaved) + Number(vaultLogSaved) + Number(courierMatchSaved);

  if (screen === 'cases') {
    return (
      <main className="desktop">
        <h1>Ghost Protocol</h1>

        <section className="case-briefing" aria-labelledby="case-menu-title">
          <h2 id="case-menu-title">select a case</h2>

          <button type="button" onClick={() => setScreen('case-one')}>
            {briefing.title}
          </button>
          <p>{caseOneCompleted ? 'Complete - Replay available' : 'Available'}</p>

          <button
            type="button"
            disabled={!caseOneCompleted}
            onClick={() => setScreen('case-two')}
          >
            Case 02 - The Unlogged Exit
          </button>
          <p>
            {caseOneCompleted
              ? 'Available to play'
              : 'submit a complete Case 01 report to unlock this case'}
          </p>
        </section>
      </main>
    );
  }

  if (screen === 'case-two') {
    return <CaseTwo onBack={() => setScreen('cases')} />;
  }

  return (
    <main className="desktop">
      <h1>Ghost Protocol</h1>
      <button type="button" onClick={() => setScreen('cases')}>
        Back to cases
      </button>
      <section className="case-briefing" aria-labelledby="case-title">
        <h2 id="case-title">{briefing.title}</h2>
        <p>{briefing.summary}</p>
        <p><strong>Objective:</strong> {briefing.objective}</p>
        {openedDocumentId === null && <p>{briefing.firstlead}</p>}
      </section>
      <button type="button" onClick={restartCase}>
        Restart Case
      </button>

      <nav className="taskbar" aria-label="Desktop apps">
        <button type="button" aria-pressed={activeApp === 'files'}
          onClick={() => setActiveApp('files')}>
          Files
        </button>
        <button type="button" aria-pressed={activeApp === 'messages'}
          onClick={() => setActiveApp('messages')}>
          Messages{messageCount > 0 ? ` (${messageCount})` : ''}
        </button>
        <button type="button" aria-pressed={activeApp === 'calendar'}
          onClick={() => setActiveApp('calendar')}>
          Calendar
        </button>
        <button type="button" aria-pressed={activeApp === 'evidence'}
          onClick={() => setActiveApp('evidence')}>
          Evidence{savedEvidenceIds.length > 0 ? ` (${savedEvidenceIds.length})` : ''}
        </button>
      </nav>

      <div
        className="app-window"
        data-app={activeApp}
        role="region"
        aria-labelledby="app-window-title"
      >
        <header className="window-titlebar">
          <h2 id="app-window-title">{appTitles[activeApp]}</h2>
        </header>

        {activeApp === 'files' ? (
          <section className="file-browser">
            <ul className="file-list" aria-label="Archive files">
              {archiveFiles.map((file) => (
                <li key={file.id}>
                  <button
                    type="button"
                    aria-pressed={selectedDocumentId === file.id}
                    onClick={() => openDocument(file.id)}
                  >
                    {file.title}
                  </button>
                </li>
              ))}
            </ul>

            {selectedDocument ? (
              <article className="open-document">
                <h3>{selectedDocument.title}</h3>
                <p>{selectedDocument.text}</p>
                {selectedDocument.id === 'printed-index' && (
                  <fieldset disabled={catalogueEvidenceSaved}>
                    <legend>{catalogueCheck.question}</legend>

                    {catalogueCheck.locations.map((location) => (
                      <button
                        key={location}
                        type="button"
                        onClick={() => {
                          if (location !== catalogueCheck.answer) {
                            setCatalogueFeedback('Check the three refence numbers again');
                            return;
                          }

                          saveEvidence(catalogueCheck.id);
                          setCatalogueFeedback('');
                        }}
                      >
                        {location}
                      </button>
                    ))}

                    <p role="status">
                      {catalogueEvidenceSaved ? 'Evidence saved.' : catalogueFeedback}
                    </p>
                  </fieldset>
                )}
                {selectedDocument.id === 'printed-index' && catalogueEvidenceSaved && (
                  <button type="button" onClick={() => openDocument(vaultLog.id)}>
                    Open recovered East Vault log
                  </button>
                )}
                {selectedDocument.id === vaultLog.id && (
                  <button
                    type="button"
                    disabled={vaultLogSaved}
                    onClick={() => saveEvidence(vaultLog.id)}
                  >
                    {vaultLogSaved ? 'Evidence saved' : 'Save log as evidence'}
                  </button>
                )}
                {selectedDocument.id === vaultLog.id && vaultLogSaved && !annexReplySaved && (
                  <button type="button" onClick={() => setActiveApp('messages')}>
                    Open the Annex reply in messages
                  </button>
                )}

                {selectedDocument.id === courierRoster.id && (
                  <fieldset disabled={courierMatchSaved}>
                    <legend>Who was assigned badge {courierRoster.badge}?</legend>

                    {courierRoster.choices.map((name) => (
                      <button
                        key={name}
                        type="button"
                        onClick={() => {
                          if (name !== courierRoster.answer) {
                            setCourierFeedback('Compare the badge number with the roster.');
                            return;
                          }

                          saveEvidence(courierRoster.id);
                          setCourierFeedback('');
                        }}
                      >
                        {name}
                      </button>
                    ))}

                    <p role="status">
                      {courierMatchSaved ? 'Evidence saved.' : courierFeedback}
                    </p>
                  </fieldset>
                )}
                {selectedDocument.id === courierRoster.id &&
                  courierMatchSaved &&
                  !courierStatementSaved && (
                    <button type="button" onClick={() => setActiveApp('messages')}>
                      Read Dev&apos;s statement in Messages
                    </button>
                  )}
                {selectedDocument.id === annexSignIn.id && (
                  <button
                    type="button"
                    disabled={annexSignInSaved}
                    onClick={() => saveEvidence(annexSignIn.id)}
                  >
                    {annexSignInSaved ? 'Evidence saved' : 'Save sign-in sheet as evidence'}
                  </button>
                )}
              </article>
            ) : (
              <p>Select a file to read it.</p>
            )}
          </section>
        ) : activeApp === 'messages' ? (
          <section>
            <p>{messageUnlocked ? message.text : 'No messages.'}</p>
            {revisionSaved && (
              <article>
                <h3>{recoveredDraft.title}</h3>
                <p>{recoveredDraft.text}</p>
                <button
                  type="button"
                  disabled={draftSaved}
                  onClick={() => saveEvidence(recoveredDraft.id)}
                >
                  {draftSaved ? 'Evidence saved' : 'Save draft as evidence'}
                </button>
                {draftSaved && !catalogueEvidenceSaved && (
                  <button
                    type="button"
                    onClick={() => {
                      openDocument('catalogue-log');
                      setActiveApp('files');
                    }}
                  >
                    check the catalogue log
                  </button>
                )}
              </article>
            )}
            {vaultLogSaved && (
              <article>
                <h3>{annexReply.title}</h3>
                <p>{annexReply.text}</p>
                <button
                  type="button"
                  disabled={annexReplySaved}
                  onClick={() => saveEvidence(annexReply.id)}
                >
                  {annexReplySaved ? 'Evidence saved' : 'Save Annex receipt as evidence'}
                </button>
                {annexReplySaved && !courierMatchSaved && (
                  <button
                    type="button"
                    onClick={() => {
                      openDocument(courierRoster.id);
                      setActiveApp('files');
                    }}
                  >
                    Open courier Roster
                  </button>
                )}
              </article>
            )}
            {courierMatchSaved && (
              <article>
                <h3>{courierStatement.title}</h3>
                <p>{courierStatement.text}</p>
                <button
                  type="button"
                  disabled={courierStatementSaved}
                  onClick={() => saveEvidence(courierStatement.id)}
                >
                  {courierStatementSaved ? 'Evidence saved.' : 'Save statement as evidence'}
                </button>
                {courierStatementSaved && !annexSignInSaved && (
                  <button
                    type="button"
                    onClick={() => {
                      openDocument(annexSignIn.id);
                      setActiveApp('files');
                    }}
                  >
                    Open Annex Sign-in
                  </button>
                )}
              </article>
            )}
          </section>
        ) : activeApp === 'calendar' ? (
          <section>
            <h3>{meeting.title}</h3>
            <p>Scheduled for {meeting.currentTime}</p>

            <details>
              <summary>Revision history</summary>
              <p>
                {meeting.changedBy} moved this meeting from{' '}
                {meeting.originalTime} to {meeting.currentTime}.
              </p>
              <button
                disabled={revisionSaved}
                onClick={() => saveEvidence(meeting.revisionId)}
              >
                {revisionSaved ? 'Evidence saved' : 'Save as evidence'}
              </button>
              {revisionSaved && !draftSaved && (
                <div>
                  <p role="status">A recovered draft is available in Messages.</p>
                  <button
                    type="button"
                    onClick={() => setActiveApp('messages')}
                  >
                    Open Messages
                  </button>
                </div>
              )}
            </details>
          </section>
        ) : (
          <section>
            {savedEvidenceIds.length === 0 && (
              <p>No evidence collected yet.</p>
            )}
            {revisionSaved && (
              <article>
                <h3>{meeting.title} · Calendar revision</h3>
                <p>
                  {meeting.changedBy} moved the meeting from{' '}
                  {meeting.originalTime} to {meeting.currentTime}.
                </p>
              </article>
            )}
            {draftSaved && (
              <article>
                <h3>{recoveredDraft.title}</h3>
                <p>{recoveredDraft.text}</p>
              </article>
            )}
            {catalogueEvidenceSaved && (
              <article>
                <h3>Catalogue cross-check</h3>
                <p>{catalogueCheck.evidence}</p>
              </article>
            )}
            {vaultLogSaved && (
              <article>
                <h3>East Vault transfer log</h3>
                <p>{vaultLog.text}</p>
              </article>
            )}
            {annexReplySaved && (
              <article>
                <h3>Restoration Annex intake receipt</h3>
                <p>{annexReply.text}</p>
              </article>
            )}
            {courierMatchSaved && (
              <article>
                <h3>Courier badge match</h3>
                <p>{courierRoster.evidence}</p>
              </article>
            )}
            {courierStatementSaved && (
              <article>
                <h3>{courierStatement.title}</h3>
                <p>{courierStatement.text}</p>
              </article>
            )}
            {annexSignInSaved && (
              <article>
                <h3>Annex sign-in sheet</h3>
                <p>{annexSignIn.text}</p>
              </article>
            )}
            <h3>Test a theory</h3>
            {!revisionSaved && <p>Save the calender revision to test a theory.</p>}

            {theories.map((theory) => (
              <button
                key={theory.id}
                type="button"
                disabled={!revisionSaved}
                onClick={() => setTestedTheoryId(theory.id)}
              >
                {theory.claim}
              </button>
            ))}

            <p role="status">
              {testedTheory?.id === 'dev-delivered-records' && annexSignInSaved
                ? 'Contradicted. The Annex clerk checked Taras staff ID and recorded her as the courier for the 9:42 AM delivery.'
                : testedTheory?.id === 'dev-delivered-records' && courierStatementSaved
                  ? 'Disputed. dev says Tara borrowed C-04. Check the Annex sign-in sheet for independent confirmation.'
                  : testedTheory?.id === 'dev-delivered-records' && !courierMatchSaved
                    ? 'Check the Annex receipt against the courier roster first.'
                    : testedTheory?.id === 'protect-the-archive' && draftSaved
                      ? 'Supported. The revision confirms the timing change, and the draft explains Miras stated reason.'
                      : testedTheory?.feedback}
            </p>
            <h3>Case report</h3>
            <p>Attach the evidence you want to submit.</p>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (!revisionSaved || !includeRevision) return;

                setReportEnding(
                  draftSaved && includeDraft ? 'supported' : 'partial',
                );
                if (reportAttachments.every(({ saved, checked }) => saved && checked)) {
                  setCaseOneCompleted(true);
                }
              }}
            >
              {reportAttachments.map(({ id, label, saved, checked, setChecked }) => (
                <div key={id}>
                  <label>
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={!saved}
                      onChange={(event) => {
                        setChecked(event.currentTarget.checked);
                        setReportEnding(null);
                      }}
                    />
                    {label}
                  </label>
                </div>
              ))}

              <button type='submit' disabled={!revisionSaved || !includeRevision}>
                submit report
              </button>
            </form>

            <div role="status">
              {reportEnding && (
                <>
                  <h4>{reportComplete ? 'Case 01 complete' : 'Report submitted'}</h4>
                  <p>{endings[reportEnding]}</p>
                  {!reportComplete && (
                    <p>You can keep investigating and submit an updated report.</p>
                  )}

                  {vaultLogSaved && includeVaultLog && <p>{endings.vaultFinding}</p>}
                  {annexReplySaved && includeAnnexReceipt && <p>{endings.annexFinding}</p>}
                  {annexSignInSaved && includeAnnexSignIn && <p>{endings.courierFinding}</p>}
                  {reportComplete && <p>{endings.completeFinding}</p>}
                </>
              )}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}