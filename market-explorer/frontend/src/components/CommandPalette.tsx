interface CommandItem {
    label: string;
    detail: string;
    module: string;
}

interface CommandPaletteProps {
    query: string;
    items: CommandItem[];
    onQueryChange: (query: string) => void;
    onSelect: (module: string) => void;
    onClose: () => void;
}

export function CommandPalette({
    query,
    items,
    onQueryChange,
    onSelect,
    onClose
}: CommandPaletteProps) {
    return (
        <div className="command-backdrop" onClick={onClose}>
            <div className="command-panel" onClick={(event) => event.stopPropagation()}>
                <input
                    autoFocus
                    className="command-input"
                    value={query}
                    placeholder="Search HedgeLab modules..."
                    onChange={(event) => onQueryChange(event.target.value)}
                />
                <div className="command-list">
                    {items.length > 0 ? items.map((item) => (
                        <button
                            key={item.module}
                            className="command-item"
                            onClick={() => onSelect(item.module)}
                        >
                            <strong>{item.label}</strong>
                            <span>{item.detail}</span>
                        </button>
                    )) : <div className="command-empty">No module matches that query.</div>}
                </div>
            </div>
        </div>
    );
}
