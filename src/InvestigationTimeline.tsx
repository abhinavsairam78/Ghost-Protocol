import { useState } from 'react';

export type TimelineEvent = {
    id: string;
    time: string;
    minute: number;
    title: string;
    description: string;
    source: string;
    category: 'confirmed' | 'reported' | 'unknown';
    requiredEvidence: string[];

};

type InvestigationTimelineProps = {
    events: TimelineEvent[];
    savedEvidenceIds: string[];
};

export default function InvestigationTimeline({
    events,
    savedEvidenceIds,
}: InvestigationTimelineProps) {
    const [selectedId, setSelectedId] = useState<string | null>(null);

    const visibleEvents = events
        .filter((event) =>
            event.requiredEvidence.every((id) =>
                savedEvidenceIds.includes(id),
            ),
        )
        .sort((a, b) => a.minute - b.minute);
    const selectedEvent = visibleEvents.find(
        (event) => event.id === selectedId,
    );

    return (
        <div className="investigation-timeline">
            <header className="timeline-header">
                <h3>Incident timeline</h3>

                <span>
                    {visibleEvents.length} / {events.length} events discovered
                </span>
            </header>

            <progress
                className="timeline-progress"
                value={visibleEvents.length}
                max={events.length}
                aria-label="Timeline reconstruction progress"
            />

            {visibleEvents.length === 0 ? (
                <p className="timeline-empty">
                    Collect evidence to reconstruct the incident.
                </p>

            ) : (
                <ol className="timeline-track">
                    {visibleEvents.map((event) => (
                        <li
                            className="timeline-entry"
                            data-category={event.category}
                            key={event.id}
                        >
                            <time className="timeline-time">{event.time}</time>

                            <div className="timeline-marker" aria-hidden="true" />

                            <button
                                type="button"
                                className="timeline-event"
                                aria-pressed={selectedId === event.id}
                                onClick={() => setSelectedId(event.id)}
                            >
                                <span className="timeline-category">
                                    {event.category}
                                </span>

                                <strong>{event.title}</strong>
                            </button>
                        </li>

                    ))}
                </ol>
            )}
            {selectedEvent && (
                <section className="timeline-inspector">
                    <span className="timeline-category">
                        {selectedEvent.category} . {selectedEvent.time}
                    </span>

                    <h4>{selectedEvent.title}</h4>

                    <p>{selectedEvent.description}</p>

                    <p className="timeline-source">
                        Source: {selectedEvent.source}
                    </p>
                </section>
            )}
        </div>
    )
}