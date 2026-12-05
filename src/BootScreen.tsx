import { useEffect, useState } from 'react';

type BootScreenProps = {
    onComplete: () => void;
};

const bootMessages = [
    'Initializing archive workstation...',
    'Checking storage integrity...',
    'Recovering previous user session...',
    'Loading local documents...',
    'Restoring message cache...',
    'WARNING: Session terminated unexpectedly.',
    'Last recorded activity: 09:17 AM',
    'Workstation recovery complete.',
];

export default function BootScreen({ onComplete }: BootScreenProps) {
    const [visibleLines, setVisibleLines] = useState(0);

    useEffect(() => {
        const timer = window.setInterval(() => {
            setVisibleLines((previous) =>
                Math.min(previous + 1, bootMessages.length),
            );
        }, 400);

        return () => window.clearInterval(timer);
    }, []);

    const progress = (visibleLines / bootMessages.length) * 100;

    useEffect(() => {
        if (visibleLines !== bootMessages.length) return;

        const timer = window.setTimeout(onComplete, 800);

        return () => window.clearTimeout(timer);
    }, [visibleLines, onComplete]);

    return (
        <main className="boot-screen">
            <div className="boot-container">
                <header className="boot-header">
                    <h1>GHOST<span>_</span></h1>
                    <p>Archive Workstation . Recovery Mode</p>
                </header>

                <div className="boot-terminal" aria-live="polite">
                    {bootMessages.slice(0, visibleLines).map((message) => (
                        <p
                            key={message}
                            className={message.startsWith('WARNING') ? 'boot-warning' : ''}
                        >
                            <span aria-hidden="true"> </span>
                            {message}
                        </p>
                    ))}

                    <span className="boot-cursor" aria-hidden="true"> </span>
                </div>

                <progress
                    className="boot-progress"
                    max={100}
                    value={progress}
                    aria-label="Workstation recovery progress"
                />

                <div className="boot-footer">
                    <span>{Math.round(progress)}% recovered</span>
                    <button type="button" onClick={onComplete}>
                        Skip intro
                    </button>
                </div>
            </div>
        </main>
    );
}