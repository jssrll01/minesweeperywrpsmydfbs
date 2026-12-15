import Icon from './Icon.jsx';

export default function EmptyState({ icon = 'Star', title, text, action }) {
  return (
    <div className="empty">
      <div className="empty-ico"><Icon name={icon} size={26} /></div>
      <h2>{title}</h2>
      {text ? <p className="text-dim">{text}</p> : null}
      {action || null}
    </div>
  );
}
