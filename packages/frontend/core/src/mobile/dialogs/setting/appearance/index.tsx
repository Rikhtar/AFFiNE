import { switchLayout } from '@affine/core/utils/board-layout';
import { useI18n } from '@affine/i18n';

import { SettingGroup } from '../group';
import { RowLayout } from '../row.layout';
import { FontStyleSetting } from './font';
import { LanguageSetting } from './language';
import { ThemeSetting } from './theme';

export const AppearanceGroup = () => {
  const t = useI18n();
  return (
    <SettingGroup title={t['com.affine.mobile.setting.appearance.title']()}>
      <ThemeSetting />
      <FontStyleSetting />
      <LanguageSetting />
      {/* [custom] web only: the native apps have no desktop layout */}
      {BUILD_CONFIG.isMobileWeb ? (
        <RowLayout
          label="Use desktop layout"
          onClick={() => switchLayout('desktop')}
        >
          Switch
        </RowLayout>
      ) : null}
    </SettingGroup>
  );
};
