(function (global) {
  'use strict';

  const DrinkApp = (global.DrinkApp = global.DrinkApp || {});

  /**
   * 輸入控制層（負責所有 DOM 事件監聽並協調 Store、API、音效與介面）
   */
  class OrderController {
    constructor({ store, renderer, sound, api }) {
      this.store = store;
      this.renderer = renderer;
      this.sound = sound;
      this.api = api;
      this._bindEvents();
    }

    async init() {
      this.store.setConnectionMode(this.api.detectMode());
      this.renderer.renderAll('init');

      // 若已連線至 Google Apps Script，嘗試從試算表同步菜單與近期訂單
      if (this.api.detectMode() !== 'demo') {
        try {
          const remoteMenu = await this.api.fetchMenu();
          if (remoteMenu && remoteMenu.drinks && remoteMenu.drinks.length) {
            this.store.setMenuData(remoteMenu);
          }
        } catch (err) {
          this.renderer.showToast('無法從試算表同步菜單，已改用內建菜單：' + err.message, true);
        }
      }
      await this.refreshOrders();
    }

    async refreshOrders() {
      this.store.setLoadingOrders(true);
      try {
        const orders = await this.api.fetchRecentOrders();
        this.store.setRecentOrders(orders);
      } catch (err) {
        this.renderer.showToast('讀取團購紀錄失敗：' + err.message, true);
      } finally {
        this.store.setLoadingOrders(false);
      }
    }

    _bindEvents() {
      const els = this.renderer.els;

      // 頂部功能按鈕
      els.connectionBadge.addEventListener('click', () => {
        this.sound.playClick();
        this.renderer.openSettingsModal(this.store.state.gasUrl);
      });

      els.soundToggleBtn.addEventListener('click', () => {
        const enabled = this.store.toggleSound();
        if (enabled) this.sound.playClick();
        this.renderer.renderHeader(this.store.state);
      });

      // 主頁籤切換
      els.tabMenuBtn.addEventListener('click', () => {
        this.sound.playFilter();
        this.store.setActiveTab('menu');
      });

      els.tabOrdersBtn.addEventListener('click', () => {
        this.sound.playFilter();
        this.store.setActiveTab('orders');
        this.refreshOrders();
      });

      document.getElementById('refreshOrdersBtn').addEventListener('click', () => {
        this.sound.playClick();
        this.refreshOrders();
      });

      // 搜尋與篩選
      els.searchInput.addEventListener('input', (e) => {
        this.store.setSearchQuery(e.target.value);
      });

      els.filterColdBtn.addEventListener('click', () => {
        this.sound.playFilter();
        this.store.toggleFilterColdOnly();
      });

      els.filterCaffeineBtn.addEventListener('click', () => {
        this.sound.playFilter();
        this.store.toggleFilterCaffeineFree();
      });

      // 分類按鈕（事件委派）
      els.categoryTabs.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-category]');
        if (!btn) return;
        this.sound.playFilter();
        this.store.setActiveCategory(btn.getAttribute('data-category'));
      });

      // 飲品卡片點擊（事件委派）
      els.drinksGrid.addEventListener('click', (e) => {
        const card = e.target.closest('[data-drink-id]');
        if (!card) return;
        this.sound.playClick();
        this.store.openDrinkModal(Number(card.getAttribute('data-drink-id')));
      });

      // 購物車內數量增減與移除（事件委派）
      els.cartItemsContainer.addEventListener('click', (e) => {
        const removeBtn = e.target.closest('[data-remove-item]');
        if (removeBtn) {
          this.sound.playRemove();
          this.store.removeCartItem(removeBtn.getAttribute('data-remove-item'));
          return;
        }
        const qtyBtn = e.target.closest('[data-qty-delta]');
        if (qtyBtn) {
          this.sound.playClick();
          const uid = qtyBtn.getAttribute('data-item-uid');
          const delta = Number(qtyBtn.getAttribute('data-qty-delta'));
          this.store.updateCartItemQuantity(uid, delta);
        }
      });

      els.clearCartBtn.addEventListener('click', () => {
        this.sound.playRemove();
        this.store.clearCart();
      });

      // 訂購人表單輸入與送出
      els.customerNameInput.addEventListener('input', (e) => {
        this.store.setCustomerInfo(e.target.value, undefined);
      });

      els.departmentInput.addEventListener('input', (e) => {
        this.store.setCustomerInfo(undefined, e.target.value);
      });

      document.getElementById('orderForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await this._handleSubmitOrder();
      });

      // 手機版快速捲動至購物車
      document.getElementById('mobileCartGoBtn').addEventListener('click', () => {
        this.sound.playClick();
        document.getElementById('cartPanel').scrollIntoView({ behavior: 'smooth' });
      });

      // 飲品客製化彈窗操作（事件委派）
      els.drinkModalBody.addEventListener('click', (e) => {
        const sizeBtn = e.target.closest('[data-draft-size]');
        if (sizeBtn) {
          this.sound.playClick();
          this.store.updateDraft({ size: sizeBtn.getAttribute('data-draft-size') });
          return;
        }
        const sugarBtn = e.target.closest('[data-draft-sugar]');
        if (sugarBtn) {
          this.sound.playClick();
          this.store.updateDraft({ sugar: sugarBtn.getAttribute('data-draft-sugar') });
          return;
        }
        const iceBtn = e.target.closest('[data-draft-ice]');
        if (iceBtn && !iceBtn.disabled) {
          this.sound.playClick();
          const iceVal = iceBtn.getAttribute('data-draft-ice');
          const beforeCount = this.store.state.draft ? this.store.state.draft.toppingIds.length : 0;
          this.store.updateDraft({ ice: iceVal });
          const afterCount = this.store.state.draft ? this.store.state.draft.toppingIds.length : 0;
          if (beforeCount > afterCount) {
            this.renderer.showToast('已自動移除僅限冷飲的加料項目', false);
          }
          return;
        }
        const toppingBtn = e.target.closest('[data-draft-topping]');
        if (toppingBtn && !toppingBtn.disabled) {
          this.sound.playClick();
          this.store.toggleDraftTopping(Number(toppingBtn.getAttribute('data-draft-topping')));
          return;
        }
        const qtyBtn = e.target.closest('[data-draft-qty]');
        if (qtyBtn && this.store.state.draft) {
          this.sound.playClick();
          const delta = Number(qtyBtn.getAttribute('data-draft-qty'));
          this.store.updateDraft({ quantity: this.store.state.draft.quantity + delta });
          return;
        }
        if (e.target.closest('#confirmAddBtn')) {
          const item = this.store.addDraftToCart();
          if (item) {
            this.sound.playAddToCart();
            this.renderer.showToast('已加入「' + item.drink.name + '」x' + item.quantity, false);
          }
        }
      });

      els.drinkModalBody.addEventListener('input', (e) => {
        if (e.target.id === 'draftNoteInput' && this.store.state.draft) {
          this.store.state.draft.note = e.target.value;
        }
      });

      // 彈窗關閉事件
      document.getElementById('closeDrinkModalBtn').addEventListener('click', () => {
        this.sound.playClick();
        this.store.closeDrinkModal();
      });

      els.drinkModal.addEventListener('click', (e) => {
        if (e.target === els.drinkModal) {
          this.store.closeDrinkModal();
        }
      });

      // GAS 連線設定彈窗
      document.getElementById('closeSettingsModalBtn').addEventListener('click', () => {
        this.sound.playClick();
        this.renderer.closeSettingsModal();
      });

      els.settingsModal.addEventListener('click', (e) => {
        if (e.target === els.settingsModal) {
          this.renderer.closeSettingsModal();
        }
      });

      document.getElementById('saveGasUrlBtn').addEventListener('click', async () => {
        const url = els.gasUrlInput.value.trim();
        this.store.setGasUrl(url);
        this.store.setConnectionMode(this.api.detectMode());
        this.sound.playClick();
        this.renderer.closeSettingsModal();
        this.renderer.renderHeader(this.store.state);

        if (url) {
          this.renderer.showToast('已儲存試算表 API 網址，正在測試連線...', false);
          await this.init();
        } else {
          this.renderer.showToast('已切換回本機展示模式', false);
          await this.refreshOrders();
        }
      });

      document.getElementById('useDemoModeBtn').addEventListener('click', async () => {
        this.store.setGasUrl('');
        this.store.setConnectionMode(this.api.detectMode());
        this.sound.playClick();
        this.renderer.closeSettingsModal();
        this.renderer.renderHeader(this.store.state);
        this.renderer.showToast('已切換為本機展示模式', false);
        await this.refreshOrders();
      });

      // 收據確認彈窗關閉
      document.getElementById('closeReceiptModalBtn').addEventListener('click', () => {
        this.sound.playClick();
        this.store.setLastReceipt(null);
      });

      document.getElementById('receiptDoneBtn').addEventListener('click', () => {
        this.sound.playClick();
        this.store.setLastReceipt(null);
      });

      // ESC 鍵關閉彈窗
      global.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          this.store.closeDrinkModal();
          this.renderer.closeSettingsModal();
          this.store.setLastReceipt(null);
        }
      });
    }

    async _handleSubmitOrder() {
      const { Order } = DrinkApp.Models;
      const order = new Order({
        customerName: this.store.state.customerName,
        department: this.store.state.department,
        items: this.store.state.cart
      });

      const validationError = order.validate();
      if (validationError) {
        this.sound.playError();
        this.renderer.showToast(validationError, true);
        if (!this.store.state.customerName) {
          this.renderer.els.customerNameInput.focus();
        }
        return;
      }

      this.store.setSubmitting(true);
      try {
        const result = await this.api.submitOrder(order);
        this.sound.playSuccess();
        this.store.clearCart();
        this.store.setLastReceipt(result);
        await this.refreshOrders();
      } catch (err) {
        this.sound.playError();
        this.renderer.showToast('送出失敗：' + (err && err.message ? err.message : String(err)), true);
      } finally {
        this.store.setSubmitting(false);
      }
    }
  }

  DrinkApp.OrderController = OrderController;
})(window);
