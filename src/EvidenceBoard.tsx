import { useRef, useState } from 'react';
import type { PointerEvent, KeyboardEvent } from 'react';

type NodePosition = {
    x: number;
    y: number;
};

type DragState = {
    id: string;
    pointerId: number;
    offsetX: number;
    offsetY: number;
};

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

    const [positions, setPositions] = useState<Record<string, NodePosition>>({});
    const [draggingId, setDraggingId] = useState<string | null>(null);
    const canvasRef = useRef<HTMLDivElement | null>(null);
    const dragRef = useRef<DragState | null>(null);

    const positionedNodes = nodes.map((node) => ({
        ...node,
        ...(positions[node.id] ?? {}),
    }));

    const selectedNode = positionedNodes.find(
        (node) => node.id === selectedId,
    );

    const visibleConnections = connections.flatMap((connection) => {
        const from = positionedNodes.find(
            (node) => node.id === connection.from,
        );

        const to = positionedNodes.find(
            (node) => node.id === connection.to,
        );

        return from && to
            ? [{ ...connection, fromNode: from, toNode: to }]
            : [];
    });

    function startDrag(
        event: PointerEvent<HTMLButtonElement>,
        node: EvidenceNode,
    ) {
        if (event.button !== 0 || !canvasRef.current) return;

        const rect = canvasRef.current.getBoundingClientRect();

        dragRef.current = {
            id: node.id,
            pointerId: event.pointerId,
            offsetX: event.clientX - rect.left - (node.x / 100) * rect.width,
            offsetY: event.clientY - rect.top - (node.y / 100) * rect.height,
        };

        event.currentTarget.setPointerCapture(event.pointerId);

        setDraggingId(node.id);
        setSelectedId(node.id);
    }

    function moveDrag(event: PointerEvent<HTMLButtonElement>) {
        const drag = dragRef.current;

        if (!drag || drag.pointerId !== event.pointerId || !canvasRef.current) {
            return;
        }

        const rect = canvasRef.current.getBoundingClientRect();

        const x =
            ((event.clientX - rect.left - drag.offsetX) / rect.width) * 100;

        const y =
            ((event.clientY - rect.top - drag.offsetY) / rect.height) * 100;

        const halfWidth =
            (event.currentTarget.offsetWidth / 2 / rect.width) * 100;

        const halfHeight =
            (event.currentTarget.offsetHeight / 2 / rect.height) * 100;

        setPositions((previous) => ({
            ...previous,
            [drag.id]: {
                x: Math.max(halfWidth, Math.min(100 - halfWidth, x)),
                y: Math.max(halfHeight, Math.min(100 - halfHeight, y)),
            },
        }));
    }

    function endDrag(event: PointerEvent<HTMLButtonElement>) {
        if (dragRef.current?.pointerId !== event.pointerId) return;

        dragRef.current = null;
        setDraggingId(null);

        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }
    }

    function moveWithKeyboard(
        event: KeyboardEvent<HTMLButtonElement>,
        node: EvidenceNode,
    ) {
        const step = event.shiftKey ? 5 : 1;

        const directions: Record<string, NodePosition> = {
            ArrowUp: { x: 0, y: -step },
            ArrowDown: { x: 0, y: step },
            ArrowLeft: { x: -step, y: 0 },
            ArrowRight: { x: step, y: 0 },
        };

        const direction = directions[event.key];

        if (!direction || !canvasRef.current) return;

        event.preventDefault();

        const rect = canvasRef.current.getBoundingClientRect();

        const halfWidth =
            (event.currentTarget.offsetWidth / 2 / rect.width) * 100;

        const halfHeight =
            (event.currentTarget.offsetHeight / 2 / rect.height) * 100;

        setPositions((previous) => ({
            ...previous,
            [node.id]: {
                x: Math.max(
                    halfWidth,
                    Math.min(100 - halfWidth, node.x + direction.x),
                ),
                y: Math.max(
                    halfHeight,
                    Math.min(100 - halfHeight, node.y + direction.y),
                ),
            },
        }));
    }

    return (
        <div className="investigation-board">
            <header className="board-header">
                <h3>Investigation board</h3>
                <span>{nodes.length} clues collected</span>
            </header>
            <button
                type="button"
                className="board-reset"
                disabled={Object.keys(positions).length === 0}
                onClick={() => setPositions({})}
            >
                Reset layout
            </button>

            {nodes.length === 0 ? (
                <div className="board-empty">
                    Collect evidence to begin building your investigation.
                </div>
            ) : (
                <>
                    <div className="board-scroll">
                        <div className="board-canvas" ref={canvasRef}>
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

                            {positionedNodes.map((node) => (
                                <button
                                    key={node.id}
                                    type="button"
                                    className={`evidence-node ${draggingId === node.id ? 'is-dragging' : ''
                                        }`}
                                    data-category={node.category}
                                    aria-pressed={selectedId === node.id}
                                    style={{
                                        left: `${node.x}%`,
                                        top: `${node.y}%`,
                                    }}
                                    onClick={() => setSelectedId(node.id)}
                                    onPointerDown={(event) => startDrag(event, node)}
                                    onPointerMove={moveDrag}
                                    onPointerUp={endDrag}
                                    onPointerCancel={endDrag}
                                    onLostPointerCapture={endDrag}
                                    onKeyDown={(event) => moveWithKeyboard(event, node)}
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