(function (global) {
  'use strict';

  const DrinkApp = (global.DrinkApp = global.DrinkApp || {});

  /**
   * 前端設定檔（前後端分離部署時，請填入您的 Google Apps Script Web App 部署網址）
   * 也可直接在網頁右上角「連線設定」介面貼上並儲存於瀏覽器。
   */
  DrinkApp.Config = {
    APP_TITLE: '日安牧場飲品｜扁平化點餐系統',
    GAS_WEB_APP_URL: 'https://script.google.com/macros/s/AKfycbwz4yEQOo3yzDHLIic_OeDgLKGLC2Q1gJOEYA-mmPeRxrkpes1Xf9VTUsJCCBjTczM9/exec',
    STORAGE_KEYS: {
      GAS_URL: 'drink_order_gas_url_v1',
      DEMO_ORDERS: 'drink_order_demo_orders_v1',
      CART: 'drink_order_cart_v1',
      CUSTOMER: 'drink_order_customer_v1',
      SOUND_ENABLED: 'drink_order_sound_v1'
    }
  };
})(window);
