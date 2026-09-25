export interface Tab {
  id: string;
  label: string;
}

interface SolapasSeccionesProps {
  tabs: Tab[];
  activeId: string | null;
}

function scrollASeccion(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function SolapasSecciones({ tabs, activeId }: SolapasSeccionesProps) {
  if (tabs.length === 0) return null;

  return (
    <div className="sticky top-16 z-30 border-b border-outline-variant/40 bg-surface/95 backdrop-blur-sm">
      <nav className="mx-auto flex max-w-6xl gap-6 overflow-x-auto px-6 sm:px-10">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => scrollASeccion(tab.id)}
            className={`whitespace-nowrap border-b-2 py-4 font-label-md text-label-md outline-none transition-colors ${
              activeId === tab.id
                ? "border-secondary text-secondary"
                : "border-transparent text-on-surface-variant hover:text-primary"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </div>
  );
}