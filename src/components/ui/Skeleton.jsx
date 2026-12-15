export function Skeleton({ h = 16, w = '100%', r, className = '', style }) {
  return <div className={'sk ' + className} aria-hidden="true" style={{ height: h, width: w, borderRadius: r, ...style }} />;
}

export function BoardSkeleton() {
  return <div className="sk sk-board" aria-hidden="true" />;
}

function Head() {
  return (
    <div className="page-head">
      <Skeleton h={34} w="46%" />
      <Skeleton h={44} w={44} />
    </div>
  );
}

function Body({ variant }) {
  if (variant === 'home') {
    return (
      <>
        <div className="hud-sk"><Skeleton h={52} /><Skeleton h={52} /><Skeleton h={52} /></div>
        <Skeleton h={48} />
        <BoardSkeleton />
        <Skeleton h={48} />
      </>
    );
  }
  if (variant === 'stats') {
    return (
      <>
        <div className="sk-grid"><Skeleton h={84} /><Skeleton h={84} /><Skeleton h={84} /><Skeleton h={84} /></div>
        <Skeleton h={180} r={20} />
        <Skeleton h={64} />
        <Skeleton h={64} />
      </>
    );
  }
  if (variant === 'settings') {
    return (
      <>
        <Skeleton h={16} w="30%" />
        <Skeleton h={190} r={20} />
        <Skeleton h={16} w="36%" />
        <Skeleton h={250} r={20} />
      </>
    );
  }
  return (
    <>
      <Skeleton h={96} r={20} />
      <Skeleton h={72} r={20} />
      <Skeleton h={72} r={20} />
      <Skeleton h={72} r={20} />
    </>
  );
}

export default function PageSkeleton({ variant = 'list' }) {
  return (
    <div className="page" role="status" aria-busy="true" aria-label="Loading">
      <Head />
      <Body variant={variant} />
      <span className="sr-only">Loading</span>
    </div>
  );
}
