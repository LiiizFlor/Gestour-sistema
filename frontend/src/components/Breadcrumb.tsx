import { Fragment } from "react";
import { Link } from "react-router-dom";

export interface BreadcrumbItem {
  label: string;
  to?: string;
  onClick?: () => void;
}

export function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-sm">
      {items.map((item, index) => {
        const esUltimo = index === items.length - 1;
        const esNavegable = !esUltimo && (item.to || item.onClick);

        return (
          <Fragment key={index}>
            {index > 0 && (
              <span className="text-gray-400" aria-hidden="true">
                /
              </span>
            )}
            {esNavegable ? (
              item.onClick ? (
                <button
                  type="button"
                  onClick={item.onClick}
                  className="rounded font-medium text-orange-600 outline-none transition-colors hover:text-orange-700 focus-visible:ring-2 focus-visible:ring-orange-500"
                >
                  {item.label}
                </button>
              ) : (
                <Link
                  to={item.to!}
                  className="rounded font-medium text-orange-600 outline-none transition-colors hover:text-orange-700 focus-visible:ring-2 focus-visible:ring-orange-500"
                >
                  {item.label}
                </Link>
              )
            ) : (
              <span
                className="truncate text-gray-500"
                aria-current={esUltimo ? "page" : undefined}
              >
                {item.label}
              </span>
            )}
          </Fragment>
        );
      })}
    </nav>
  );
}
