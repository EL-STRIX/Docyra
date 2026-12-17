import { useState, useEffect, useRef } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export function AnimatedSelect({
  value,
  onChange,
  options = [],
  placeholder = 'Select an option',
  ariaLabel,
  className = '',
  buttonClassName = '',
  variant = 'field',
  icon: Icon = null,
  disabled = false,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const selectedOption = options.find((opt) => opt.value === value);
  const displayLabel = selectedOption ? selectedOption.label : placeholder;
  const isPlaceholder = !selectedOption || value === '';

  const variantClasses =
    variant === 'pill'
      ? 'py-3 px-4 rounded-full shadow-sm'
      : 'h-11 px-3 rounded-lg';

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={ariaLabel || placeholder}
        className={`w-full border text-sm flex items-center justify-between gap-2 bg-white transition-[border-color,box-shadow] duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses} ${
          isOpen
            ? 'border-brand-primary ring-2 ring-brand-primary/15'
            : 'border-neutral-border hover:border-brand-primary/70'
        } ${buttonClassName}`}
      >
        <span className="flex items-center gap-2 min-w-0">
          {Icon && <Icon className="w-4 h-4 text-brand-primary shrink-0" strokeWidth={1.5} />}
          <span
            className={`truncate ${
              isPlaceholder ? 'text-neutral-text-secondary' : 'text-neutral-text-primary font-medium'
            }`}
          >
            {displayLabel}
          </span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-neutral-text-secondary shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isOpen ? 'rotate-180 text-brand-primary' : ''
          }`}
          strokeWidth={1.5}
        />
      </button>

      <div
        role="listbox"
        aria-label={ariaLabel || placeholder}
        className={`absolute left-0 right-0 mt-2 bg-white rounded-xl border border-neutral-border shadow-[0_10px_28px_rgba(26,46,46,0.1)] p-1.5 z-40 max-h-60 overflow-y-auto origin-top transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen
            ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
            : 'opacity-0 -translate-y-1.5 scale-[0.98] pointer-events-none'
        }`}
      >
        {options.map((opt) => {
          const isSelected = opt.value === value;
          return (
            <button
              key={opt.value || '__empty__'}
              type="button"
              role="option"
              aria-selected={isSelected}
              onClick={() => {
                onChange(opt.value);
                setIsOpen(false);
              }}
              className={`w-full px-3 py-2 rounded-lg text-sm text-left flex items-center justify-between gap-2 transition-colors duration-150 cursor-pointer ${
                isSelected
                  ? 'bg-brand-primary-light text-brand-primary font-medium'
                  : 'text-neutral-text-primary hover:bg-neutral-bg'
              }`}
            >
              <span className="truncate">{opt.label}</span>
              {isSelected && <Check className="w-4 h-4 text-brand-primary shrink-0" strokeWidth={1.5} />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default AnimatedSelect;
