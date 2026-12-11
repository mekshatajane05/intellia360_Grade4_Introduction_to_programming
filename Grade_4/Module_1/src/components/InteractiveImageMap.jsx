import { IMAGE_MANIFEST } from '../data/imageManifest.js';

/**
 * Interactive image selector that binds clickable SVG hitboxes directly to the
 * image's natural viewBox coordinate system so selection areas never drift.
 */
export function InteractiveImageMap({
  imageId,
  selectedIds = [],
  onSelectRegion,
  disabled = false,
  showAllOutlines = false,
}) {
  const image = IMAGE_MANIFEST[imageId];
  if (!image) return null;

  const { width, height } = image.viewBox;
  const regions = image.regions || [];

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        aspectRatio: `${width} / ${height}`,
        borderRadius: '16px',
        overflow: 'hidden',
        border: '2px solid var(--color-border-strong)',
        background: 'var(--color-bg-canvas)',
      }}
    >
      <img
        src={image.path}
        alt={image.alt}
        style={{ width: '100%', height: '100%', objectFit: 'fill', display: 'block' }}
      />

      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
        }}
        role="group"
        aria-label="Interactive objects in scene"
      >
        {regions.map((region) => {
          const isSelected = selectedIds.includes(region.id);
          const strokeColor = isSelected
            ? region.isCorrect
              ? '#16a34a'
              : '#ea580c'
            : showAllOutlines
              ? 'rgba(37, 99, 235, 0.55)'
              : 'transparent';
          const fillColor = isSelected
            ? region.isCorrect
              ? 'rgba(34, 197, 94, 0.22)'
              : 'rgba(249, 115, 22, 0.22)'
            : 'rgba(37, 99, 235, 0.04)';

          const handleActivate = () => {
            if (!disabled && onSelectRegion) {
              onSelectRegion(region);
            }
          };

          const handleKeyDown = (e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
              e.preventDefault();
              handleActivate();
            }
          };

          const { x, y, width: rw, height: rh } = region.coords;

          return (
            <g
              key={region.id}
              role="button"
              tabIndex={disabled ? -1 : 0}
              aria-label={region.label}
              aria-pressed={isSelected}
              onClick={handleActivate}
              onKeyDown={handleKeyDown}
              style={{ cursor: disabled ? 'default' : 'pointer', outline: 'none' }}
            >
              <rect
                x={x}
                y={y}
                width={rw}
                height={rh}
                rx={18}
                fill={fillColor}
                stroke={strokeColor}
                strokeWidth={isSelected ? 7 : 4}
                strokeDasharray={isSelected ? undefined : '10 8'}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
