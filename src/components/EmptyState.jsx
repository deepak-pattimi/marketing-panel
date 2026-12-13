import React from 'react';
import { Inbox, RotateCcw, SearchX } from 'lucide-react';
import '../css/EmptyState.css';

/**
 * Consistent empty state block shown across grids, tables, and sidebars when
 * no records exist or when search/filter criteria return zero matches.
 */
export default function EmptyState({
  icon,
  isFiltered = false,
  title,
  description,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  variant = 'card',
  compact = false,
  style,
}) {
  const Icon = icon || (isFiltered ? SearchX : Inbox);
  const iconSize = compact ? 20 : 26;
  const resolvedTitle = title || (isFiltered ? 'No matching results' : 'No data available');

  const classes = [
    'qin-empty-state',
    variant === 'embedded' ? 'is-embedded' : '',
    compact ? 'is-compact' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} style={style} role="status" aria-live="polite">
      <div className="qin-empty-icon-wrap" aria-hidden="true">
        <Icon size={iconSize} strokeWidth={1.8} />
      </div>
      <h3 className="qin-empty-title">{resolvedTitle}</h3>
      {description && <p className="qin-empty-desc">{description}</p>}
      {(onAction || onSecondaryAction) && (
        <div className="qin-empty-actions">
          {onAction && actionLabel && (
            <button type="button" className="qin-empty-btn" onClick={onAction}>
              {isFiltered && <RotateCcw size={14} />}
              {actionLabel}
            </button>
          )}
          {onSecondaryAction && secondaryActionLabel && (
            <button type="button" className="qin-empty-btn is-primary" onClick={onSecondaryAction}>
              {secondaryActionLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
