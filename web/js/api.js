(function (global) {
  'use strict';

  const DrinkApp = (global.DrinkApp = global.DrinkApp || {});

  /**
   * 後端 API 通訊層（分離式架構）
   * 支援三種模式：
   * 1. gas-native：直接部署於 Google Apps Script HtmlService，使用 google.script.run
   * 2. gas-remote：前端獨立託管於 web/，透過 fetch() 呼叫遠端 GAS Web App URL (doGet/doPost)
   * 3. demo：尚未設定 GAS URL 時的本機展示模式（寫入 localStorage 模擬試算表儲存）
   */
  class OrderApiClient {
    constructor(store, config) {
      this.store = store;
      this.config = config;
    }

    detectMode() {
      if (global.google && global.google.script && global.google.script.run) {
        return 'gas-native';
      }
      if (this.store.state.gasUrl) {
        return 'gas-remote';
      }
      return 'demo';
    }

    async fetchMenu() {
      const mode = this.detectMode();
      this.store.setConnectionMode(mode);

      if (mode === 'gas-native') {
        return new Promise((resolve, reject) => {
          global.google.script.run
            .withSuccessHandler((res) => resolve(res))
            .withFailureHandler((err) => reject(err))
            .getMenuData();
        });
      }

      if (mode === 'gas-remote') {
        const url = this._buildActionUrl(this.store.state.gasUrl, 'menu');
        const res = await fetch(url, { method: 'GET' });
        const json = await res.json();
        if (!json.ok) throw new Error(json.error || '無法載入試算表菜單');
        return json.data;
      }

      return null;
    }

    async submitOrder(order) {
      const mode = this.detectMode();
      this.store.setConnectionMode(mode);
      const payload = order.toPayload();

      if (mode === 'gas-native') {
        return new Promise((resolve, reject) => {
          global.google.script.run
            .withSuccessHandler((res) => {
              if (res && res.ok) resolve(res);
              else reject(new Error((res && res.error) || '寫入試算表失敗'));
            })
            .withFailureHandler((err) => reject(err))
            .submitOrder(payload);
        });
      }

      if (mode === 'gas-remote') {
        // 使用 text/plain 以符合 CORS simple request，避免 GAS Web App 觸發 OPTIONS preflight
        const res = await fetch(this.store.state.gasUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload)
        });
        const json = await res.json();
        if (!json.ok) {
          throw new Error(json.error || '送出至試算表失敗');
        }
        return json;
      }

      // Demo 本機模擬模式
      return this._saveDemoOrder(order);
    }

    async fetchRecentOrders() {
      const mode = this.detectMode();
      this.store.setConnectionMode(mode);

      if (mode === 'gas-native') {
        return new Promise((resolve, reject) => {
          global.google.script.run
            .withSuccessHandler((res) => resolve((res && res.orders) || []))
            .withFailureHandler((err) => reject(err))
            .getRecentOrders(30);
        });
      }

      if (mode === 'gas-remote') {
        const url = this._buildActionUrl(this.store.state.gasUrl, 'orders');
        const res = await fetch(url, { method: 'GET' });
        const json = await res.json();
        if (!json.ok) throw new Error(json.error || '無法讀取訂單紀錄');
        return json.orders || [];
      }

      return this._loadDemoOrders();
    }

    _buildActionUrl(baseUrl, action) {
      const sep = baseUrl.indexOf('?') === -1 ? '?' : '&';
      return baseUrl + sep + 'action=' + encodeURIComponent(action);
    }

    _loadDemoOrders() {
      try {
        const raw = global.localStorage.getItem(this.config.STORAGE_KEYS.DEMO_ORDERS);
        return raw ? JSON.parse(raw) : [];
      } catch (_) {
        return [];
      }
    }

    _saveDemoOrder(order) {
      const now = new Date();
      const pad = function (n) { return String(n).padStart(2, '0'); };
      const createdAt =
        now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()) + ' ' +
        pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds());
      const orderId = 'DEMO-' + pad(now.getHours()) + pad(now.getMinutes()) + pad(now.getSeconds());

      const summary = order.items
        .map(function (item) {
          const topText = item.toppings.length
            ? '+' + item.toppings.map(function (t) { return t.name; }).join('+')
            : '';
          return item.drink.name + '(' + item.size + '/' + item.sugar + '/' + item.ice + topText + ') x' + item.quantity;
        })
        .join('；');

      const record = {
        orderId: orderId,
        createdAt: createdAt,
        customerName: order.customerName,
        department: order.department,
        totalCups: order.getTotalCups(),
        summary: summary,
        totalAmount: order.getTotalAmount(),
        status: '本機展示（未連接 GAS）'
      };

      const existing = this._loadDemoOrders();
      const updated = [record].concat(existing).slice(0, 30);
      try {
        global.localStorage.setItem(this.config.STORAGE_KEYS.DEMO_ORDERS, JSON.stringify(updated));
      } catch (_) {}

      return {
        ok: true,
        orderId: orderId,
        createdAt: createdAt,
        customerName: order.customerName,
        department: order.department,
        totalCups: record.totalCups,
        totalAmount: record.totalAmount,
        summary: summary,
        message: '已儲存於本機展示紀錄（連接 Google Apps Script 後將直接寫入試算表）'
      };
    }
  }

  DrinkApp.OrderApiClient = OrderApiClient;
})(window);
