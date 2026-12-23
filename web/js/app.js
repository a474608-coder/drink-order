(function (global) {
  'use strict';

  const DrinkApp = (global.DrinkApp = global.DrinkApp || {});

  /**
   * 應用程式啟動入口（組合各獨立模組）
   */
  function bootstrap() {
    const config = DrinkApp.Config;
    const menuJson = DrinkApp.MENU_DATA;

    const store = new DrinkApp.OrderStore(menuJson, config);
    const sound = new DrinkApp.SoundEngine(store);
    const api = new DrinkApp.OrderApiClient(store, config);

    const brandCanvas = new DrinkApp.Canvas.BrandCanvas(document.getElementById('brandCanvas'));
    brandCanvas.start();

    const previewCanvas = new DrinkApp.Canvas.DrinkPreviewCanvas(null);
    const renderer = new DrinkApp.UIRenderer(store, previewCanvas);

    store.subscribe(function (_state, reason) {
      renderer.renderAll(reason);
    });

    const controller = new DrinkApp.OrderController({
      store: store,
      renderer: renderer,
      sound: sound,
      api: api
    });

    controller.init();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})(window);
