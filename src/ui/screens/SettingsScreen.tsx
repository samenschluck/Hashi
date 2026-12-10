import { useState } from 'react';
import { LINKS } from '../../config/game.ts';
import { useAdStore } from '../../state/adStore.ts';
import { useAppStore } from '../../state/appStore.ts';
import { LanguageSwitch } from '../components/LanguageSwitch.tsx';
import { ShieldIcon, StarIcon } from '../components/Icons.tsx';
import {
  Button,
  Card,
  Dialog,
  LinkButton,
  ScreenFrame,
  SectionLabel,
  Toggle,
} from '../components/Ui.tsx';

export function SettingsScreen(): React.JSX.Element {
  const t = useAppStore((store) => store.t);
  const back = useAppStore((store) => store.back);
  const settings = useAppStore((store) => store.save.settings);
  const update = useAppStore((store) => store.updateSettings);

  const privacyOptionsRequired = useAdStore((store) => store.privacyOptionsRequired);
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <ScreenFrame title={t('settings.title')} onBack={back} backLabel={t('common.back')}>
      <SectionLabel>{t('settings.section.game')}</SectionLabel>
      <Card className="divide-y divide-white/[0.06]">
        <Toggle
          label={t('settings.sound')}
          checked={settings.sound}
          onChange={(value) => {
            update({ sound: value });
          }}
        />
        <Toggle
          label={t('settings.vibration')}
          checked={settings.vibration}
          onChange={(value) => {
            update({ vibration: value });
          }}
        />
        <Toggle
          label={t('settings.leftHanded')}
          checked={settings.leftHanded}
          onChange={(value) => {
            update({ leftHanded: value });
          }}
        />
        <Toggle
          label={t('settings.colorblind')}
          description={t('settings.colorblindHint')}
          checked={settings.colorblind}
          onChange={(value) => {
            update({ colorblind: value });
          }}
        />
      </Card>

      {/* Die einzige Stelle, an der sich die Sprache aendern laesst. Den Weg
          hierher zeigt im Hauptmenue die geteilte Flagge am Menuepunkt. */}
      <SectionLabel>{t('settings.language')}</SectionLabel>
      <Card className="flex min-h-14 items-center justify-center py-2">
        <LanguageSwitch />
      </Card>

      <SectionLabel>{t('settings.section.about')}</SectionLabel>
      <Card className="divide-y divide-white/[0.06] py-1">
        <LinkButton href={LINKS.store} icon={<StarIcon className="h-5 w-5" />}>
          {t('settings.rate')}
        </LinkButton>
        {/* Pflicht nach Googles Richtlinie zu Nutzerdaten: die Erklaerung muss
            auch in der App erreichbar sein, nicht nur im Store-Eintrag. */}
        <LinkButton href={LINKS.privacy[settings.locale]} icon={<ShieldIcon className="h-5 w-5" />}>
          {t('settings.privacyPolicy')}
        </LinkButton>
        {/* Der Punkt erscheint nur, wenn die UMP-SDK ihn verlangt — dort, wo er
            rechtlich noetig ist, ist er Pflicht; anderswo waere er eine tote Option. */}
        {privacyOptionsRequired ? (
          <button
            type="button"
            onClick={() => {
              void useAdStore.getState().openPrivacySettings();
            }}
            className="flex min-h-14 w-full flex-col items-start justify-center px-1 py-2 text-left active:bg-white/5"
          >
            <span className="text-sm text-slate-100">{t('settings.privacy')}</span>
            <span className="text-xs text-slate-400">{t('settings.privacyHint')}</span>
          </button>
        ) : null}
      </Card>

      <div className="mt-6">
        <Button
          variant="danger"
          full
          onClick={() => {
            setConfirmClear(true);
          }}
        >
          {t('settings.clearData')}
        </Button>
      </div>

      {confirmClear ? (
        <Dialog
          title={t('settings.clearData')}
          onDismiss={() => {
            setConfirmClear(false);
          }}
          actions={
            <>
              <Button
                variant="primary"
                full
                onClick={() => {
                  setConfirmClear(false);
                  void useAppStore.getState().clearProgress();
                }}
              >
                {t('common.confirm')}
              </Button>
              <Button
                variant="ghost"
                full
                onClick={() => {
                  setConfirmClear(false);
                }}
              >
                {t('common.cancel')}
              </Button>
            </>
          }
        >
          {t('settings.clearDataConfirm')}
        </Dialog>
      ) : null}
    </ScreenFrame>
  );
}
