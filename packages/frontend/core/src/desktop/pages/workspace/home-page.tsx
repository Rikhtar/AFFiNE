// [custom] "/home": opens the page chosen as home page, or "All docs" when
// none is set (or it was deleted). This is where AFFiNE starts.
import { HomePageService } from '@affine/core/modules/home-page';
import { WorkbenchService } from '@affine/core/modules/workbench';
import { useServices } from '@toeverything/infra';
import { useEffect } from 'react';

export const Component = () => {
  const { homePageService, workbenchService } = useServices({
    HomePageService,
    WorkbenchService,
  });

  useEffect(() => {
    const controller = new AbortController();
    const workbench = workbenchService.workbench;
    homePageService
      .resolveHomePage(controller.signal)
      .then(homePageId => {
        if (controller.signal.aborted) return;
        if (homePageId) {
          workbench.openDoc(homePageId, { replaceHistory: true });
        } else {
          workbench.openAll({ replaceHistory: true });
        }
      })
      .catch(console.error);
    return () => controller.abort();
  }, [homePageService, workbenchService]);

  return null;
};
