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
  legendItems,
  onColorModeChange,
  onRotateLeft,
  onRotateRight,
  onTiltUp,
  onTiltDown,
  onResetCamera,
  chunkCount,
  onChunkCountChange,
  seedCount,
  onSeedCountChange,
  onGenerateChunks,
  onHide,
  selectedChunk
}) {
  return (
    <div className="control-panel"> {/*первая react панель*/}
      <div className="control-panel__header">
        <div className="control-panel__heading">
          <div className="control-panel__eyebrow">3D Chunk Viewer</div>
          <div className="control-panel__title">Chunk Height City</div>
        </div>

        <button
          type="button"
          className="control-panel__toggle"
          onClick={onHide}
        >
          Hide
        </button>
      </div>

      <div className="control-panel__section-title">Color Mode</div>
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

      <div className={`control-panel__legend ${colorMode === 'biome' ? 'is-biome' : ''}`}> {/*легенда цветов*/}
        {legendItems.map((item) => (
          <div key={item.label} className="control-panel__legend-item">
            <span
              className="control-panel__legend-swatch"
              style={{'--legend-color': `rgb(${item.color.join(' ')})`}}
            />
            <span>{item.label}</span>
          </div>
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

      <div className="control-panel__section-title">Generator</div>
      <div className="control-panel__generator">
        <label className="control-panel__field">
          <span className="control-panel__label">Chunk Count</span>
          <input
            className="control-panel__input"
            type="number"
            min="4"
            max="1000"
            step="1"
            value={chunkCount}
            onChange={(event) => onChunkCountChange(event.target.value)}
          />
        </label>

        <label className="control-panel__field">
          <span className="control-panel__label">Seed Count</span>
          <input
            className="control-panel__input"
            type="number"
            min="1"
            max="12"
            step="1"
            value={seedCount}
            onChange={(event) => onSeedCountChange(event.target.value)}
          />
        </label>

        <ActionButton label="Generate Chunks" onClick={onGenerateChunks} accent />
      </div>

      <div className="control-panel__axes-note">
        X Axis: red line
        <br />
        Y Axis: blue line
      </div>

      <div className="control-panel__section-title">Selected Chunk</div>
      <div className="control-panel__selected-name">{selectedChunk.chunk}</div>
      <div className="control-panel__stats">
        <div>Biome: {selectedChunk.biome}</div>
        <div>Coords: {selectedChunk.x}, {selectedChunk.y}</div>
        <div>Height: {selectedChunk.z}</div>
        <div>Neighbors: {selectedChunk.neighbors.length}</div>
        <div className="control-panel__links">Adjacent Chunks: {selectedChunk.neighbors.join(', ')}</div>
      </div>
    </div>
  );
}
