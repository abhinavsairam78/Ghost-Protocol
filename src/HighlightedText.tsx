type HighlightedTextProps = {
    text: string;
    query: string;
};

export default function HighlightedText({
    text,
    query,
}: HighlightedTextProps) {
    const trimmedQuery = query.trim();

    if (!trimmedQuery) {
        return <>{text}</>;
    }

    const escapedQuery = trimmedQuery.replace(
        /[.*+?^${}()|[\]\\]/g,
        '\\$&'
    );

    const pattern = new RegExp(`(${escapedQuery})`, 'gi');
    const parts = text.split(pattern);

    return (
        <>
            {parts.map((part, index) =>
                index % 2 === 1 ? (
                    <mark className="search-highlight" key={index}>
                        {part}
                    </mark>
                ) : (
                    <span key={index}>{part}</span>
                ),
            )}
        </>
    );
}