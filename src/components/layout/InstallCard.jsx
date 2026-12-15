import { useState } from 'react';
import { Card } from '../ui/Card.jsx';
import Button from '../ui/Button.jsx';
import Sheet from '../ui/Sheet.jsx';
import Icon from '../ui/Icon.jsx';
import IconButton from '../ui/IconButton.jsx';
import { usePwa } from '../../hooks/usePwa.js';
import { useData } from '../../store/DataContext.jsx';
import { isIOS, isStandalone, promptInstall } from '../../lib/pwa.js';

export function IosSheet({ open, onClose }) {
  return (
    <Sheet open={open} onClose={onClose} title="Install on iPhone or iPad">
      <ol className="steps">
        <li>Open this page in Safari.</li>
        <li>Tap the Share button in the toolbar.</li>
        <li>Choose Add to Home Screen.</li>
        <li>Tap Add. Mines then opens like a normal app and works offline.</li>
      </ol>
    </Sheet>
  );
}

export default function InstallCard() {
  const pwa = usePwa();
  const { data, dismissInstallHint } = useData();
  const [help, setHelp] = useState(false);
  const ios = isIOS();
  if (data.meta.installHintDismissed || pwa.installed || isStandalone()) return null;
  if (!pwa.canInstall && !ios) return null;
  return (
    <Card>
      <div className="install">
        <div className="item-ico acc"><Icon name="Smartphone" size={22} /></div>
        <div className="grow">
          <div className="item-title">Install Mines</div>
          <div className="item-sub">Play offline from your home screen.</div>
        </div>
        <Button variant="primary" size="sm" onClick={() => (pwa.canInstall ? promptInstall() : setHelp(true))}>{pwa.canInstall ? 'Install' : 'How'}</Button>
        <IconButton label="Dismiss" onClick={dismissInstallHint}><Icon name="X" size={18} /></IconButton>
      </div>
      <IosSheet open={help} onClose={() => setHelp(false)} />
    </Card>
  );
}
