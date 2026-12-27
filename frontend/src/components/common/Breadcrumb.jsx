import { Link } from 'react-router-dom';
import { FiChevronRight, FiHome } from 'react-icons/fi';

export default function Breadcrumb({ items = [] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-1.5 text-sm text-base-content/60 mb-4">
      <Link to="/" className="hover:text-primary flex items-center gap-1">
        <FiHome className="w-3.5 h-3.5" />
      </Link>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={`${item.label}-${idx}`} className="flex items-center gap-1.5">
            <FiChevronRight className="w-3.5 h-3.5 text-base-content/35" />
            {isLast || !item.to ? (
              <span className="font-medium text-base-content">{item.label}</span>
            ) : (
              <Link to={item.to} className="hover:text-primary transition">
                {item.label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
