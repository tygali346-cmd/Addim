import { Accessibility, X } from 'lucide-react';
import { useLocale } from '../i18n';
import { ModalFrame } from './ModalFrame';

export interface AccessibilitySettings {
  fontSize: 100 | 125 | 150;
  contrast: 'normal' | 'high';
  colorBlindness: 'none' | 'grayscale' | 'protanopia' | 'deuteranopia' | 'tritanopia';
  reduceMotion: boolean;
  readingFont: boolean;
}

interface AccessibilityModalProps {
  onClose: () => void;
  settings: AccessibilitySettings;
  setSettings: (settings: AccessibilitySettings) => void;
}

export function AccessibilityModal({ onClose, settings, setSettings }: AccessibilityModalProps) {
  const { tr } = useLocale();
  const title = tr('Əlçatanlıq ayarları', 'Accessibility settings');
  const colorFilters = [
    ['none', tr('Yoxdur', 'None')], ['grayscale', tr('Ağ-qara', 'Grayscale')],
    ['protanopia', tr('Protanopiya', 'Protanopia')], ['deuteranopia', tr('Deyteranopiya', 'Deuteranopia')],
    ['tritanopia', tr('Tritanopiya', 'Tritanopia')]
  ] as const;
  return (
    <ModalFrame label={title} onClose={onClose} className="max-w-lg">
      <header className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
        <div>
          <h2 className="mb-2 flex flex-wrap items-center gap-2 text-lg font-bold [overflow-wrap:anywhere]"><Accessibility aria-hidden="true" className="shrink-0" />{title}</h2>
          <p className="text-sm text-muted-blue">{tr('Dəyişikliklər bu cihazda saxlanılır.', 'Changes are saved on this device.')}</p>
        </div>
        <button type="button" autoFocus aria-label={tr('Bağla', 'Close')} onClick={onClose} className="a11y-choice">
          <X aria-hidden="true" size={18} />
        </button>
      </header>
      <div className="space-y-5">
        <fieldset>
          <legend className="mb-2 font-bold">{tr('Mətn ölçüsü', 'Text size')}</legend>
          <div className="flex flex-wrap gap-2">
            {([100, 125, 150] as const).map(size => (
              <button type="button" key={size} className="a11y-choice" aria-pressed={settings.fontSize === size}
                onClick={() => setSettings({ ...settings, fontSize: size })}>{size}%</button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 font-bold">{tr('Kontrast', 'Contrast')}</legend>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="a11y-choice" aria-pressed={settings.contrast === 'normal'}
              onClick={() => setSettings({ ...settings, contrast: 'normal' })}>{tr('Normal', 'Standard')}</button>
            <button type="button" className="a11y-choice" aria-pressed={settings.contrast === 'high'}
              onClick={() => setSettings({ ...settings, contrast: 'high' })}>{tr('Yüksək', 'High')}</button>
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 font-bold">{tr('Rəngi fərqləndirmə filtri', 'Color-vision filter')}</legend>
          <div className="flex flex-wrap gap-2">
            {colorFilters.map(([id, label]) => (
              <button type="button" key={id} className="a11y-choice" aria-pressed={settings.colorBlindness === id}
                onClick={() => setSettings({ ...settings, colorBlindness: id })}>{label}</button>
            ))}
          </div>
        </fieldset>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="a11y-choice" aria-pressed={settings.reduceMotion}
            onClick={() => setSettings({ ...settings, reduceMotion: !settings.reduceMotion })}>{tr('Hərəkəti azalt', 'Reduce motion')}</button>
          <button type="button" className="a11y-choice" aria-pressed={settings.readingFont}
            onClick={() => setSettings({ ...settings, readingFont: !settings.readingFont })}>{tr('Sadə şrift', 'Reading-friendly font')}</button>
        </div>
        <button type="button" className="a11y-choice" onClick={onClose}>{tr('Hazırdır', 'Done')}</button>
      </div>
    </ModalFrame>
  );
}
