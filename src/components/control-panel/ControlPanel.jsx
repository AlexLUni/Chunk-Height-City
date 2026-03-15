function ActionButton({label, onClick, active = false, accent = false}) {
  const className = [
    'control-panel__button',
    active ? 'is-active' : '',
    accent ? 'is-accent' : ''
  ].filter(Boolean).join(' ');

  return (
    <button
      type="button"
      onClick={onClick}
      className={className}
    >
      {label}
    </button>
  );
}

export function ControlPanel({
  colorMode,
  colorModes,
  onColorModeChange,
  onRotateLeft,
  onRotateRight,
  onTiltUp,
  onTiltDown,
  onResetCamera,
  selectedChunk
}) {
  return (
    <div className="control-panel"> {/*первая react панель*/}
      <div className="control-panel__eyebrow">Chunk Height City</div>
      <div className="control-panel__title">XYZ Viewer</div>

      <div className="control-panel__section-title">Color mode</div>
      <div className="control-panel__buttons"> {/*кнопки режимов*/}
        {colorModes.map((mode) => (
          <ActionButton
            key={mode.id}
            label={mode.label}
            onClick={() => onColorModeChange(mode.id)}
            active={colorMode === mode.id}
          />
        ))}
      </div>

      <div className="control-panel__section-title">Camera</div>
      <div className="control-panel__buttons"> {/*кнопки камеры*/}
        <ActionButton label="Turn left" onClick={onRotateLeft} />
        <ActionButton label="Turn right" onClick={onRotateRight} />
        <ActionButton label="Tilt up" onClick={onTiltUp} />
        <ActionButton label="Tilt down" onClick={onTiltDown} />
        <ActionButton label="Reset" onClick={onResetCamera} accent />
      </div>

      <div className="control-panel__axes-note">
        Ось X: красная линия
        <br />
        Ось Y: голубая линия
      </div>

      <div className="control-panel__section-title">Selected chunk</div>
      <div className="control-panel__selected-name">{selectedChunk.chunk}</div>
      <div className="control-panel__stats">
        <div>Biome: {selectedChunk.biome}</div>
        <div>XYZ: {selectedChunk.x}, {selectedChunk.y}, {selectedChunk.z}</div>
        <div>Neighbors: {selectedChunk.neighbors.length}</div>
        <div className="control-panel__links">Links: {selectedChunk.neighbors.join(', ')}</div>
      </div>
    </div>
  );
}
