import { useEffect, useState } from 'react';
import { loadProgress, saveProgress, type ReportEnding } from './saveProgress';
import { firstCase } from './cases/firstCase';
import './App.css';
import CaseTwo from './CaseTwo';
import { loadCaseTwoReportSubmitted } from './saveCaseTwoProgress';
import { loadCaseThreeReportSubmitted } from './saveCaseThreeProgress';
import BootScreen from './BootScreen';
import {
  initializeAudio,
  playStartup,
  playClick,
  playNotification,
  playEvidence,
  playCompletion,
  startAmbience,
  stopAmbience,
  setAudioMuted,
} from './audio';
import EvidenceBoard from './EvidenceBoard';
import CaseThree from './CaseThree';


import type {
  EvidenceNode,
  EvidenceConnection,
  PlayerConnection,
} from './EvidenceBoard';

import { validateConnection } from './connectionValidator';
import InvestigationTimeline from './InvestigationTimeline';
import type { TimelineEvent } from './InvestigationTimeline';
import HighlightedText from './HighlightedText';
import PersonnelApp from './PersonnelApp';
import type { PersonnelFinding } from './PersonnelApp';
import type { DialogueQuestion } from './cases/dialogues';



type DesktopApp = 'files' | 'messages' | 'calendar' | 'evidence' | 'personnel';
type Screen = 'cases' | 'boot' | 'case-one' | 'case-two' | 'case-three' | 'final-briefing';
const appTitles: Record<DesktopApp, string> = {
  files: 'Files',
  messages: 'Messages',
  calendar: 'Calendar',
  evidence: 'Evidence',
  personnel: 'Personnel',
};

export default function App() {
  const [activeApp, setActiveApp] = useState<DesktopApp>('files');
  const [initialProgress] = useState(loadProgress);
  const [playerConnections, setPlayerConnections] = useState<PlayerConnection[]>(initialProgress.playerConnections ?? []);
  const [askedDialogueIds, setAskedDialogueIds] = useState<string[]>(initialProgress.askedDialogueIds ?? []);

  function recordAskedQuestion(id: string) {
    setAskedDialogueIds((previous) =>
      previous.includes(id) ? previous : [...previous, id],
    );
  }
  const [screen, setScreen] = useState<Screen>('cases');
  const [isMuted, setIsMuted] = useState(false);

  const [caseOneCompleted, setCaseOneCompleted] = useState(
    initialProgress.caseOneCompleted ??
    (initialProgress.reportEnding === 'supported' &&
      initialProgress.includeRevision === true &&
      initialProgress.includeDraft === true &&
      initialProgress.includeVaultLog === true &&
      initialProgress.includeAnnexReceipt === true &&
      initialProgress.includeAnnexSignIn === true),
  );
  const [caseTwoCompleted, setCaseTwoCompleted] = useState(
    loadCaseTwoReportSubmitted,
  );
  const [caseThreeCompleted, setCaseThreeCompleted] = useState(
    loadCaseThreeReportSubmitted,
  );

  const [openedDocumentId, setOpenedDocumentId] = useState<string | null>(
    initialProgress.openedDocumentId ?? null,
  );
  const [selectedDocumentId, setSelectedDocumentId] = useState<string | null>(
    initialProgress.openedDocumentId ?? null,
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [recentDocumentIds, setRecentDocumentIds] = useState<string[]>([]);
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
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    if (!notification) return;

    const timer = window.setTimeout(() => {
      setNotification(null);
    }, 8000);

    return () => window.clearTimeout(timer);
  }, [notification]);

  useEffect(() => {
    setAudioMuted(isMuted);

    if (screen === 'case-one' && !isMuted) {
      void initializeAudio()
        .then(() => startAmbience())
        .catch(() => { });
    } else {
      stopAmbience();
    }

    return () => stopAmbience();
  }, [screen, isMuted]);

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
      playerConnections,
      askedDialogueIds,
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
    playerConnections,
    askedDialogueIds,
  ]);

  const { document: caseDocument, message, meeting, theories, recoveredDraft, endings, briefing, archiveDocuments, catalogueCheck, vaultLog, annexReply, courierRoster, courierStatement, annexSignIn, } = firstCase;

  function openDocument(id: string) {
    playClick();
    setSelectedDocumentId(id);

    setRecentDocumentIds((previous) => [
      id,
      ...previous.filter((documentId) => documentId !== id),
    ].slice(0, 4));

    if (id === caseDocument.id) {
      if (openedDocumentId !== caseDocument.id) {
        playNotification();
        setNotification('A new message has been received.');
      }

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

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredFiles = archiveFiles.filter(
    (file) =>
      file.title.toLowerCase().includes(normalizedQuery) ||
      file.text.toLowerCase().includes(normalizedQuery),
  );

  const recentFiles = recentDocumentIds.flatMap((id) => {
    const file = archiveFiles.find((entry) => entry.id === id);
    return file ? [file] : [];
  });

  const testedTheory = theories.find((theory) => theory.id === testedTheoryId);
  function saveEvidence(id: string) {
    if (savedEvidenceIds.includes(id)) return;

    playEvidence();

    setSavedEvidenceIds((ids) =>
      ids.includes(id) ? ids : [...ids, id],
    );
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
    setNotification(null);
    setPlayerConnections([]);
    setAskedDialogueIds([]);
    setRecentDocumentIds([]);
    setSearchQuery('');
  }
  const messageUnlocked = openedDocumentId === message.unlockAfterOpening;
  const messageCount = Number(messageUnlocked) + Number(revisionSaved) + Number(vaultLogSaved) + Number(courierMatchSaved);

  const evidenceNodes: EvidenceNode[] = [
    {
      id: meeting.revisionId,
      title: 'Calendar revision',
      description:
        `${meeting.changedBy} changed the meeting from ` +
        `${meeting.originalTime} to ${meeting.currentTime}.`,
      category: 'record',
      x: 20,
      y: 16,
    },
    {
      id: recoveredDraft.id,
      title: 'Mira’s recovered draft',
      description: recoveredDraft.text,
      category: 'message',
      x: 75,
      y: 16,
    },
    {
      id: catalogueCheck.id,
      title: 'Missing catalogue entries',
      description: catalogueCheck.evidence,
      category: 'document',
      x: 20,
      y: 39,
    },
    {
      id: vaultLog.id,
      title: 'East Vault log',
      description: vaultLog.text,
      category: 'record',
      x: 75,
      y: 39,
    },
    {
      id: annexReply.id,
      title: 'Annex receipt',
      description: annexReply.text,
      category: 'message',
      x: 20,
      y: 62,
    },
    {
      id: courierRoster.id,
      title: 'Courier badge match',
      description: courierRoster.evidence,
      category: 'document',
      x: 75,
      y: 62,
    },
    {
      id: courierStatement.id,
      title: 'Dev’s statement',
      description: courierStatement.text,
      category: 'message',
      x: 20,
      y: 85,
    },
    {
      id: annexSignIn.id,
      title: 'Annex sign-in sheet',
      description: annexSignIn.text,
      category: 'record',
      x: 75,
      y: 85,
    },
    {
      id: 'testimony:tara-badge',
      title: 'Taras account of the badge transfer',
      description: 'Tara says she borrowed Devs badge because hers would not scan.',
      category: 'message',
      x: 47.5,
      y: 85,
    },
  ];

  const expectedConnections: EvidenceConnection[] = [
    {
      from: meeting.revisionId,
      to: recoveredDraft.id,
      label: 'Miras draft explains the meeting time change.',

    },
    {
      from: recoveredDraft.id,
      to: catalogueCheck.id,
      label: 'Both records concern missing archive material'
    },
    {
      from: catalogueCheck.id,
      to: catalogueCheck.id,
      label: 'The missing records were stored in the East Vault.',
    },
    {
      from: vaultLog.id,
      to: annexReply.id,
      label: 'The Annex receipt corroborates the transfer destination.',
    },
    {
      from: annexReply.id,
      to: courierRoster.id,
      label: 'Both records identify badge C-04.',
    },
    {
      from: courierRoster.id,
      to: courierStatement.id,
      label: 'Dev explains who borrowed his assigned badge.',
    },
    {
      from: courierStatement.id,
      to: annexSignIn.id,
      label: 'The clerks sign-in sheet corroborates Taras involvement.',
    },
    {
      from: courierStatement.id,
      to: 'testimony:tara-badge',
      label: 'Dev and tara consistent accounts of the badge loan. The annex sign-in is the seperate record that identifies who delivered the documents.',

    },
    {
      from: 'testimony:tara-badge',
      to: annexSignIn.id,
      label: 'Tara says she borrowed C-04. The clerk seperately records checking Taras staff ID when she delivered the records at 9:42 AM. The sign-in sheet supports the delivery finding. It does not record the badge loan.',
    },
  ];
  const taraTestimonyId = 'testimony:tara-badge';

  function hasSupportedConnection(firstId: string, secondId: string) {
    return playerConnections.some(
      ({ from, to, status }) =>
        status === 'supported' &&
        savedEvidenceIds.includes(from) &&
        savedEvidenceIds.includes(to) &&
        ((from === firstId && to === secondId) ||
          (from === secondId && to === firstId)),
    )
  }

  const badgeLoanCompared = hasSupportedConnection(
    courierStatement.id,
    taraTestimonyId,
  );

  const deliveryCorroborated = hasSupportedConnection(
    taraTestimonyId,
    annexSignIn.id,
  );

  const timelineEvents: TimelineEvent[] = [
    {
      id: 'original-handoff',
      time: '09:00 AM',
      minute: 540,
      title: 'Original archive handoff',
      description: 'The archive handoff was originally scheduled for 9:00 AM before being moved to 9:30 AM.',
      source: 'Calendar revision',
      category: 'confirmed',
      requiredEvidence: [meeting.revisionId],
    },
    {
      id: 'archivist-sign-id',
      time: '09:24 AM',
      minute: 564,
      title: 'Archivist enters East Vault',
      description: 'The East Vault access log records the archivist signing in at 9:24 AM.',
      source: 'East Vault transfer log',
      category: 'confirmed',
      requiredEvidence: [vaultLog.id],
    },
    {
      id: 'records-transfer',
      time: '09:27 AM',
      minute: 567,
      title: 'Missing records marked for transfer',
      description: 'Records A-17, A-22 and A-31 were listed for transfer to Restoration Annex.',
      source: 'East Vault transfer log',
      category: 'confirmed',
      requiredEvidence: [vaultLog.id],
    },
    {
      id: 'revised-handoff',
      time: '09:30 AM',
      minute: 570,
      title: 'Revised handoff time',
      description: 'The revised meeting was scheduled for 9:30 AM. The calendar does not confirm who attended.',
      source: 'Calendar revision',
      category: 'confirmed',
      requiredEvidence: [meeting.revisionId],
    },
    {
      id: 'badge-transfer',
      time: '09:30 AM',
      minute: 570,
      title: 'Reported transfer of badge C-04',
      description: 'Dev Malik claims that he lent his assigned courier badge to Tara Bose.',
      source: 'Dev Malik’s statement',
      category: 'reported',
      requiredEvidence: [courierStatement.id],
    },
    {
      id: 'annex-delivery',
      time: '09:42 AM',
      minute: 582,
      title: 'Records arrive at Restoration Annex',
      description: 'All three missing records were received under courier badge C-04.',
      source: 'Annex sign-in sheet',
      category: 'confirmed',
      requiredEvidence: [annexSignIn.id],
    },
    {
      id: 'courier-identification',
      time: '09:42 AM',
      minute: 582,
      title: 'Tara identified as courier',
      description: 'The Annex clerk records checking Tara Bose’s staff ID before accepting the delivery.',
      source: 'Annex sign-in sheet',
      category: 'confirmed',
      requiredEvidence: [annexSignIn.id],
    },
    {
      id: 'unresolved-disappearance',
      time: 'After 09:24 AM',
      minute: 583,
      title: 'Archivist’s whereabouts unresolved',
      description: 'The collected records establish the delivery route, but the archivist’s movements after the East Vault sign-in remain unresolved.',
      source: 'Comparison of vault and Annex records',
      category: 'unknown',
      requiredEvidence: [
        vaultLog.id,
        annexReply.id,
        annexSignIn.id,
      ],
    },
  ];

  const personnelFindings: PersonnelFinding[] = [
    {
      id: 'mira-revision',
      personId: 'mira',
      title: 'Meeting time changed.',
      description: 'The calender revision records Mira changing the handoff from 9:00 AM to 9:30 AM.',
      requiredEvidence: [meeting.revisionId],
    },

    {
      id: 'mira-motive',
      personId: 'mira',
      title: 'Stated reason for the change',
      description: recoveredDraft.text,
      requiredEvidence: [recoveredDraft.id],
    },
    {
      id: 'dev-badge',
      personId: 'dev',
      title: 'Badge C-04 assigned',
      description: courierRoster.evidence,
      requiredEvidence: [courierRoster.id],
    },
    {
      id: 'dev-statment',
      personId: 'dev',
      title: 'Courier statement',
      description: courierStatement.text,
      requiredEvidence: [courierStatement.id],
    },
    {
      id: 'tara-statement',
      personId: 'tara',
      title: 'Reported badge transfer',
      description: 'Dev claims that Tara borrowed his courier badge at 9:30 AM.',
      requiredEvidence: [courierStatement.id],
    },
    {
      id: 'tara-delivery',
      personId: 'tara',
      title: 'Delivery corroborated',
      description: annexSignIn.text,
      requiredEvidence: [annexSignIn.id],
    },
    {
      id: 'leena-sgin-in',
      personId: 'leena',
      title: 'Recorded identity verification',
      description: 'Leena records checking Taras Staff ID before receiving the missing archive records.',
      requiredEvidence: [annexSignIn.id],
    },
  ];

  const dialogueQuestions: DialogueQuestion[] = [
    {
      id: 'mira-introduction',
      personId: 'mira',
      question: 'What is your role in the archive?',
      response: 'I coordinate archive transfers. Every scheduled handoff passes through my department.',
      requiredEvidence: [],
    },
    {
      id: 'mira-meeting',
      personId: 'mira',
      question: 'Why did you move the 9:00 AM handoff?',
      response: 'The archivist needed additional time. I adjusted the schedule accordingly.',
      requiredEvidence: [meeting.revisionId],
    },
    {
      id: 'mira-draft',
      personId: 'mira',
      question: 'Your recovered draft mentions deleted records. Explains.',
      response: 'There were inconsistencies in the catalogue. I wanted the archivist to preserve a copy before the originals disappeared.',
      requiredEvidence: [recoveredDraft.id],
    },
    {
      id: 'dev-introduction',
      personId: 'dev',
      question: 'What were your duties that morning?',
      response: 'I was assigned to internal deliveries and dispatch coordination.',
      requiredEvidence: [],
    },
    {
      id: 'dev-badge',
      personId: 'dev',
      question: 'The Annex receipt records your badge. Were you there?',
      response: 'C-04 is assigned to me, but you should check who was carrying it that morning.',
      requiredEvidence: [annexReply.id, courierRoster.id],
    },
    {
      id: 'dev-transfer',
      personId: 'dev',
      question: 'Why did you lend your badge to Tara?',
      response: 'Her badge was failing to scna. I lent her mine at around 9:30 and remained at dispatch.',
      requiredEvidence: [courierStatement.id],
    },
    {
      id: 'tara-introduction',
      personId: 'tara',
      question: 'What is your responsibility?',
      response: 'I transport documents between archive department and the Restoration Annex.',
      requiredEvidence: [],
    },
    {
      id: 'tara-badge',
      personId: 'tara',
      question: 'Dev says you borrowed C-04. Is that correct?',
      response: 'Yes. My badge was malfunctioning, so I used his for the transfer.',
      requiredEvidence: [courierStatement.id],
      testimonyTitle: 'Taras account of the badge transfer'
    },
    {
      id: 'tara-delivery',
      personId: 'tara',
      question: 'Where was the archivist during the delivery?',
      response: 'I delivered the three records myself. I did not see the archivist at the Annex.',
      requiredEvidence: [annexSignIn.id],
    },
    {
      id: 'leena-introduction',
      personId: 'leena',
      question: 'Who verifies incoming archive records?',
      response: 'I record incoming transfers and verify the courier identity.',
      requiredEvidence: [],
    },
    {
      id: 'leena-verification',
      personId: 'leena',
      question: 'Can you confirm who delivered the missing record?',
      response: 'I checked Tara Bose staff Id at 9:42 AM. She delivered all three records using badge C-04.',
      requiredEvidence: [annexSignIn.id],
    },
  ];


  if (screen === 'boot') {
    return <BootScreen onComplete={() => setScreen('case-one')} />;
  }
  if (screen === 'cases') {
    return (
      <main className="desktop title-screen">
        <header className="title-intro">
          <h1>Ghost<br />Protocol</h1>
          <p>The archivist is missing. Their laptop is still running.</p>
        </header>

        <div className="case-grid">
          <section className="case-cover" aria-labelledby="case-one-title">
            <p className="case-label">Case 01</p>
            <h2 id="case-one-title">The Missing Archivist</h2>
            <p>
              Search the files, trace the handoff, and build a report from
              what you can verify.
            </p>
            <button
              className="launch-case"
              type="button"
              onClick={() => {
                void initializeAudio()
                  .then(playStartup)
                  .catch(() => { });
                setScreen('boot');

              }}
            >
              {caseOneCompleted ? 'Reopen investigation' : 'Open case'}
            </button>
          </section>

          <section className="case-cover" aria-labelledby="case-two-title">
            <p className="case-label">Case 02</p>
            <h2 id="case-two-title">The Unlogged Exit</h2>

            {caseOneCompleted ? (
              <>
                {caseTwoCompleted && <p>Complete</p>}
                <button type="button" onClick={() => setScreen('case-two')}>
                  {caseTwoCompleted ? 'Review case' : 'Open case'}
                </button>
              </>
            ) : (
              <p>Locked · Submit a complete Case 01 report to unlock.</p>
            )}
          </section>

          <section className="case-cover" aria-labelledby="case-three-title">
            <p className="case-label">Case 03</p>
            <h2 id="case-three-title">The Duplicate Order</h2>

            {caseTwoCompleted ? (
              <>
                {caseThreeCompleted && <p>Complete</p>}
                <button type="button" onClick={() => setScreen('case-three')}>
                  {caseThreeCompleted ? 'Review case' : 'Open case'}
                </button>
              </>
            ) : (
              <p>Locked · Submit the Case 02 report to unlock.</p>
            )}
          </section>
        </div>

        {caseThreeCompleted && (
          <button type="button" onClick={() => setScreen('final-briefing')}>
            Read final briefing
          </button>
        )}
      </main>
    );
  }

  if (screen === 'case-two') {
    return (
      <CaseTwo
        onBack={() => setScreen('cases')}
        onComplete={() => setCaseTwoCompleted(true)}
        initialView={caseTwoCompleted ? 'report' : 'records'}
      />
    );
  }

  if (screen === 'case-three' && caseTwoCompleted) {
    return (
      <CaseThree
        onBack={() => setScreen('cases')}
        onComplete={() => setCaseThreeCompleted(true)}
        onReadBriefing={() => setScreen('final-briefing')}
        initialView={caseThreeCompleted ? 'report' : 'investigation'}
      />
    );
  }

  if (screen === 'final-briefing' && caseThreeCompleted) {
    return (
      <main className="desktop archive-workstation">
        <header className="workstation-header">
          <div>
            <p className="workstation-label">Ghost Protocol</p>
            <h1>Final briefing</h1>
          </div>

          <button type="button" onClick={() => setScreen('cases')}>
            Back to cases
          </button>
        </header>

        <div className="app-window">
          <header className="window-titlebar">
            <h2>The search for Asha Menon</h2>
          </header>

          <section>
            <article className="open-document">
              <h3>Last confirmed sighting</h3>
              <p>
                At 10:19 AM, the old catalogue room clerk checked Asha
                Menon’s staff ID and recorded her entry.
              </p>

              <h3>What the investigation established</h3>
              <ol>
                <li>
                  The three original records reached the Restoration Annex.
                  The clerk identified Tara Bose as the courier.
                </li>
                <li>
                  The witness account, lift log, and inventory point to the
                  Lower Records Room as the likely destination of Asha’s cart.
                  The person who moved it remains unidentified.
                </li>
                <li>
                  The duplicate order led to a sealed envelope at North
                  Dispatch. The review slip records three copies and a note
                  inside. That note led to the catalogue room ledger.
                </li>
              </ol>

              <h3>What remains open</h3>
              <p>
                The note was signed only “A.” Its author and Asha’s movements
                after the 10:19 AM entry remain unverified.
              </p>
            </article>
          </section>
        </div>
      </main>
    );
  }

  function connectEvidence(from: string, to: string) {
    if (from === to) return;

    if (
      !savedEvidenceIds.includes(from) ||
      !savedEvidenceIds.includes(to)
    ) {
      return;
    }

    setPlayerConnections((previous) => {
      const exists = previous.some(
        (connection) =>
          (connection.from === from && connection.to === to) ||
          (connection.to === from && connection.from === to),
      );

      if (exists) return previous;

      return [...previous, { from, to, status: 'unverified' }];
    });
  }

  function disconnectEvidence(from: string, to: string) {
    setPlayerConnections((previous) =>
      previous.filter(
        (connection) =>
          !(
            (connection.from === from && connection.to === to) ||
            (connection.to === from && connection.from === to)
          ),
      ))
  }

  function verifyEvidenceConnection(from: string, to: string) {
    const result = validateConnection(
      from,
      to,
      expectedConnections,
    );

    setPlayerConnections((previous) =>
      previous.map((connection) => {
        const matches =
          (connection.from === from && connection.to === to) ||
          (connection.from === to && connection.to === from);

        return matches
          ? { ...connection, status: result.status }
          : connection;
      }),
    );

    return result.explanation;
  }
  return (
    <main className="desktop archive-workstation">
      <header className="workstation-header">
        <div>
          <p className="workstation-label">Ghost Protocol / Archive workstation</p>
          <h1>{briefing.title}</h1>
        </div>

        <div className="workstation-actions">
          <button
            type="button"
            className="audio-toggle"
            aria-pressed={isMuted}
            onClick={() => setIsMuted((previous) => !previous)}
          >
            {isMuted ? 'Sound off' : 'Sound on'}
          </button>
          <button type="button" onClick={() => setScreen('cases')}>
            Back to cases
          </button>
          <button type="button" onClick={restartCase}>
            Restart case
          </button>
        </div>

        <div className="workstation-objective">
          <p>{briefing.objective}</p>
          <details>
            <summary>Case briefing</summary>
            <p>{briefing.summary}</p>
          </details>
        </div>
      </header>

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
        <button type="button" aria-pressed={activeApp === 'personnel'}
          onClick={() => setActiveApp('personnel')}>
          Personnel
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
            <aside className="archive-sidebar">
              <div className="archive-search">
                <label htmlFor="archive-search-input">Search archive</label>

                <input
                  id="archive-search-input"
                  type="search"
                  placeholder="Filename or keyword..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                />

                <small role="status">
                  {filteredFiles.length} of {archiveFiles.length} files
                </small>
              </div>
              {!normalizedQuery && recentFiles.length > 0 && (
                <section className="recent-files">
                  <h3>Recently opened</h3>

                  {recentFiles.map((file) => (
                    <button
                      key={file.id}
                      type="button"
                      onClick={() => openDocument(file.id)}
                    >
                      <span aria-hidden="true">📄</span>
                      {file.title}
                    </button>
                  ))}
                </section>
              )}

              <h3 className="archive-folder-title">Archive files</h3>

              <ul className="file-list" aria-label="Archive files">
                {filteredFiles.map((file) => (
                  <li key={file.id}>
                    <button
                      type="button"
                      aria-pressed={selectedDocumentId === file.id}
                      onClick={() => openDocument(file.id)}
                    >
                      <span className="file-icon" aria-hidden="true">📄</span>
                      {file.title}
                    </button>
                  </li>
                ))}
              </ul>

              {filteredFiles.length === 0 && (
                <p className="archive-no-results">
                  No matching documents.
                </p>
              )}
            </aside>

            {selectedDocument ? (
              <article className="open-document">
                <h3>{selectedDocument.title}</h3>
                <p>
                  <HighlightedText
                    text={selectedDocument.text}
                    query={searchQuery}
                  />
                </p>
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
              <div className="document-empty">
                <p>{openedDocumentId === null ? briefing.firstlead : 'Select a file to read it.'}</p>
              </div>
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
        ) : activeApp === 'personnel' ? (
          <PersonnelApp
            findings={personnelFindings}
            savedEvidenceIds={savedEvidenceIds}
            questions={dialogueQuestions}
            askedIds={askedDialogueIds}
            onAsk={recordAskedQuestion}
            onSaveTestimony={saveEvidence}
          />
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
            <EvidenceBoard
              nodes={evidenceNodes.filter((node) =>
                savedEvidenceIds.includes(node.id)
              )}
              playerConnections={playerConnections}
              onConnect={connectEvidence}
              onDisconnect={disconnectEvidence}
              onVerify={verifyEvidenceConnection}
            />
            {savedEvidenceIds.includes(taraTestimonyId) && (
              <section className="evidence-inspector" aria-labelledby="courier-finding">
                <h4 id="courier-finding">Who made the 9:42 AM delivery?</h4>

                <p role="status">
                  {badgeLoanCompared && deliveryCorroborated
                    ? 'Dev and Tara give consistent account of the badge loan. The clerks sign-in sheet identifies Tara as the courier who delivered the records at 9:42 AM.'
                    : badgeLoanCompared
                      ? 'Dev and Tara agree about the badge loan. Compare Taras testimony with the Annex sign-in sheet to establish who made the delivery.'
                      : deliveryCorroborated
                        ? 'The clerks sign-in sheet identifies Tara as the courier. Compare Taras testimony with dev statement to check how she got C-04.'
                        : 'Compare Tara testimony with Devs statment and the Annex sign-in sheet. Verify both connections on the board.'}
                </p>
              </section>
            )}
            <InvestigationTimeline
              events={timelineEvents}
              savedEvidenceIds={savedEvidenceIds}
            />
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
                  playCompletion();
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
      {notification && (
        <aside className="game-notification" aria-label="Incoming message">
          <div className="notification-icon" aria-hidden="true">
            mail
          </div>
          <div className="notification-content">
            <span className="notification-label">INCOMING TRANSMISSION</span>

            <p role="status">{notification}</p>

            <button
              type="button"
              onClick={() => {
                setActiveApp('messages');
                setNotification(null);
              }}
            >
              Open message
            </button>
          </div>
          <button
            className="notification-close"
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setNotification(null)}
          >
            x
          </button>
        </aside>
      )}
    </main>
  );
}