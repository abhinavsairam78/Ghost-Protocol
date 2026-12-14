import { useState } from 'react';
import { personnel } from './cases/personnel';
import DialoguePanel from './DialoguePanel';
import type { DialogueQuestion } from './cases/dialogues';

export type PersonnelFinding = {
    id: string;
    personId: string;
    title: string;
    description: string;
    requiredEvidence: string[];
};

type PersonnelAppProps = {
    findings: PersonnelFinding[];
    savedEvidenceIds: string[];
    questions: DialogueQuestion[];
    askedIds: string[];
    onAsk: (id: string) => void;
    onSaveTestimony: (id: string) => void;
};

export default function PersonnelApp({
    findings,
    savedEvidenceIds,
    questions,
    askedIds,
    onAsk,
    onSaveTestimony,
}: PersonnelAppProps) {
    const [selectedId, setSelectedId] = useState('mira');

    const selectedPerson = personnel.find(
        (person) => person.id === selectedId,
    );

    const visibleFindings = findings.filter(
        (finding) =>
            finding.personId === selectedId &&
            finding.requiredEvidence.every((id) =>
                savedEvidenceIds.includes(id),
            ),
    );

    return (
        <section className="personnel-app">
            <aside className="personnel-list">
                <h3>Staff directory</h3>

                {personnel.map((person) => (
                    <button
                        key={person.id}
                        type="button"
                        className="personnel-entry"
                        aria-pressed={selectedId === person.id}
                        onClick={() => setSelectedId(person.id)}
                    >
                        <span className="personnel-avatar">
                            {person.initials}

                            <img
                                src={`${import.meta.env.BASE_URL}${person.portrait}`}
                                alt=""
                                onError={(event) => {
                                    event.currentTarget.hidden = true;
                                }}
                            />
                        </span>

                        <span>
                            <strong>{person.name}</strong>
                            <small>{person.role}</small>
                        </span>
                    </button>
                ))}
            </aside>

            {selectedPerson && (
                <div className="personnel-dossier">
                    <header className="dossier-header">
                        <div className="employee-id-card">
                            <div className="id-card-heading">
                                ARCHIVE OPERATIONS
                            </div>

                            <div className="id-card-photo">
                                <span>{selectedPerson.initials}</span>

                                <img
                                    key={selectedPerson.id}
                                    src={`${import.meta.env.BASE_URL}${selectedPerson.portrait}`}
                                    alt={`Employee photograph of ${selectedPerson.name}`}
                                    onError={(event) => {
                                        event.currentTarget.hidden = true;
                                    }}
                                />
                            </div>

                            <strong>{selectedPerson.name}</strong>

                            <span className="id-card-number">
                                {selectedPerson.employeeId}
                            </span>


                            <div className="id-card-footer">
                                {selectedPerson.clearance}
                            </div>

                        </div>

                        <div>
                            <p className="dossier-label">Personnel records</p>
                            <h2>{selectedPerson.name}</h2>
                            <p>{selectedPerson.role}</p>
                        </div>
                    </header>

                    <dl className="dossier-information">
                        <dt>Employee ID</dt>
                        <dd>{selectedPerson.employeeId}</dd>

                        <dt>Department</dt>
                        <dd>{selectedPerson.department}</dd>

                        <dt>Responsibilities</dt>
                        <dd>{selectedPerson.description}</dd>

                        <dt>Access clearance</dt>
                        <dd>{selectedPerson.clearance}</dd>
                    </dl>

                    <section className="dossier-findings">
                        <h3>
                            Investigation findings ({visibleFindings.length})
                        </h3>

                        {visibleFindings.length === 0 ? (
                            <p>No related evidence collected yet.</p>
                        ) : (
                            visibleFindings.map((finding) => (
                                <article key={finding.id}>
                                    <h4>{finding.title}</h4>
                                    <p>{finding.description}</p>
                                </article>
                            ))
                        )}
                    </section>
                    <DialoguePanel
                        key={selectedPerson.id}
                        personId={selectedPerson.id}
                        personName={selectedPerson.name}
                        questions={questions}
                        savedEvidenceIds={savedEvidenceIds}
                        askedIds={askedIds}
                        onAsk={onAsk}
                        onSaveTestimony={onSaveTestimony}
                    />
                </div>
            )}
        </section>
    );
}