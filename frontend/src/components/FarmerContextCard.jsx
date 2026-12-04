import { useState } from 'react';

export function FarmerContextCard({
  consent,
  profile,
  copy,
  onToggleConsent,
  onChangeProfile,
  onClearSavedData,
}) {
  const [showClearedNotice, setShowClearedNotice] = useState(false);
  const memCopy = copy.farmerMemory;
  if (!memCopy) return null;

  const handleToggle = (checked) => {
    if (checked) {
      setShowClearedNotice(false);
    }
    onToggleConsent(checked);
  };

  const handleClear = () => {
    onClearSavedData();
    setShowClearedNotice(true);
  };

  return (
    <section className="context-card" aria-label={memCopy.title}>
      <div className="context-header">
        <h2 className="context-title">🌾 {memCopy.title}</h2>
        <span className={`context-status-pill ${consent ? 'on' : 'off'}`}>
          {consent ? memCopy.consentOn : memCopy.consentOff}
        </span>
      </div>

      <label className="context-consent-row">
        <input
          type="checkbox"
          className="context-checkbox"
          checked={consent}
          onChange={(e) => handleToggle(e.target.checked)}
        />
        <span className="context-consent-label">{memCopy.consentLabel}</span>
      </label>

      <p className="context-privacy-note">{memCopy.privacyNote}</p>

      {showClearedNotice && !consent && memCopy.clearedMsg && (
        <p className="context-cleared-notice" role="status" aria-live="polite">
          {memCopy.clearedMsg}
        </p>
      )}

      {consent && (
        <div className="context-fields">
          <div className="context-field">
            <label htmlFor="farmer-district" className="context-field-label">
              {memCopy.districtLabel}
            </label>
            <input
              id="farmer-district"
              type="text"
              className="context-input"
              maxLength={60}
              value={profile.district}
              placeholder={memCopy.districtPlaceholder}
              onChange={(e) => onChangeProfile('district', e.target.value)}
            />
          </div>

          <div className="context-field">
            <label htmlFor="farmer-crops" className="context-field-label">
              {memCopy.cropsLabel}
            </label>
            <input
              id="farmer-crops"
              type="text"
              className="context-input"
              maxLength={220}
              value={profile.cropsText}
              placeholder={memCopy.cropsPlaceholder}
              onChange={(e) => onChangeProfile('cropsText', e.target.value)}
            />
          </div>

          <div className="context-field-row">
            <div className="context-field">
              <label htmlFor="farmer-soil" className="context-field-label">
                {memCopy.soilLabel}
              </label>
              <select
                id="farmer-soil"
                className="context-select"
                value={profile.soil_type}
                onChange={(e) => onChangeProfile('soil_type', e.target.value)}
              >
                <option value="">{memCopy.selectPlaceholder}</option>
                {memCopy.soilOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="context-field">
              <label htmlFor="farmer-irrigation" className="context-field-label">
                {memCopy.irrigationLabel}
              </label>
              <select
                id="farmer-irrigation"
                className="context-select"
                value={profile.irrigation_type}
                onChange={(e) =>
                  onChangeProfile('irrigation_type', e.target.value)
                }
              >
                <option value="">{memCopy.selectPlaceholder}</option>
                {memCopy.irrigationOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="context-actions">
            <button
              type="button"
              className="btn-secondary btn-compact"
              onClick={handleClear}
            >
              🗑️ {memCopy.clearBtn}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
