import { useState } from 'react';
import { personnel } from './cases/personnel';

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
};

export default function PersonnelApp({
    findings,
    savedEvidenceIds,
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
                        <div className="dossier-portrait" aria-hidden="true">
                            {selectedPerson.initials}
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
                </div>
            )}
        </section>
    );
}