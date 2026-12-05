import { useState } from 'react';

export type EvidenceNode = {
    id: string;
    title: string;
    description: string;
    category: 'document' | 'message' | 'record';
    x: number;
    y: number;
};

export type EvidenceConnection = {
    from: string;
    to: string;
    label: string;
};

type EvidenceBoardProps = {
    nodes: EvidenceNode[];
    connections: EvidenceConnection[];
};

export default function EvidenceBoard({
    nodes,
    connections,
}: EvidenceBoardProps) {
    const [selectedId, setSelectedId] = useState<string | null>(null);

    const selectedNode = nodes.find((node) => node.id === selectedId);

    const visibleConnections = connections.flatMap((connection) => {
        const from = nodes.find((node) => node.id === connection.from);
        const to = nodes.find((node) => node.id === connection.to);

        return from && to ? [{ ...connection, fromNode: from, toNode: to }] : [];
    });

    return (
        <div className="investigation-board">
            <header className="board-header">
                <h3>Investigation board</h3>
                <span>{nodes.length} clues collected</span>
            </header>

            {nodes.length === 0 ? (
                <div className="board-empty">
                    Collect evidence to begin building your investigation.
                </div>
            ) : (
                <>
                    <div className="board-scroll">
                        <div className="board-canvas">
                            <svg
                                className="board-connections"
                                viewBox="0 0 100 100"
                                preserveAspectRatio="none"
                                aria-hidden="true"
                            >
                                {visibleConnections.map((connection) => (
                                    <line
                                        key={`${connection.from}-${connection.to}`}
                                        x1={connection.fromNode.x}
                                        y1={connection.fromNode.y}
                                        x2={connection.toNode.x}
                                        y2={connection.toNode.y}
                                        stroke="#b38a52"
                                        strokeWidth="0.35"
                                        strokeDasharray="1 0.7"
                                    />
                                ))}
                            </svg>

                            {nodes.map((node) => (
                                <button
                                    key={node.id}
                                    type="button"
                                    className="evidence-node"
                                    data-category={node.category}
                                    aria-pressed={selectedId === node.id}
                                    style={{
                                        left: `${node.x}%`,
                                        top: `${node.y}%`,
                                    }}
                                    onClick={() => setSelectedId(node.id)}
                                >
                                    <span className="node-category">
                                        {node.category}
                                    </span>

                                    <strong>{node.title}</strong>
                                </button>
                            ))}
                        </div>
                    </div>

                    {selectedNode && (
                        <section className="evidence-inspector">
                            <h4>{selectedNode.title}</h4>
                            <p>{selectedNode.description}</p>

                            {visibleConnections
                                .filter(
                                    (connection) =>
                                        connection.from === selectedId ||
                                        connection.to === selectedId,
                                )
                                .map((connection) => (
                                    <p
                                        className="connection-description"
                                        key={`${connection.from}-${connection.to}`}
                                    >
                                        ↳ {connection.label}
                                    </p>
                                ))}
                        </section>
                    )}
                </>
            )}
        </div>
    );
}