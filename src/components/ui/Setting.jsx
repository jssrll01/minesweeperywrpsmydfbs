export function SettingRow({ label, hint, wide, children }) {
  return (
    <div className="setting-row">
      <div className="setting-text">
        <div className="setting-label">{label}</div>
        {hint ? <div className="setting-hint">{hint}</div> : null}
      </div>
      <div className={'setting-ctl' + (wide ? ' wide' : '')}>{children}</div>
    </div>
  );
}

export function SettingGroup({ title, children }) {
  return (
    <section className="group">
      <h2 className="section-title">{title}</h2>
      <div className="card card-flush">{children}</div>
    </section>
  );
}
