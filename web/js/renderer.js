(function (global) {
  'use strict';

  const DrinkApp = (global.DrinkApp = global.DrinkApp || {});

  /**
   * 內嵌扁平化 SVG 圖示庫（零外部圖片/字型依賴）
   */
  const SVG_ICONS = {
    cold: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"/></svg>',
    leaf: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>',
    cart: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.5"/><circle cx="17" cy="20" r="1.5"/><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 1.9-1.5L21 8H7"/></svg>',
    check: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    soundOn: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    soundOff: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * 渲染邏輯層（負責把 OrderStore 狀態渲染至 DOM 與 Canvas）
   */
  class UIRenderer {
    constructor(store, previewCanvas) {
      this.store = store;
      this.previewCanvas = previewCanvas;
      this.els = this._queryElements();
    }

    _queryElements() {
      return {
        connectionBadge: document.getElementById('connectionBadge'),
        connectionText: document.getElementById('connectionText'),
        soundToggleBtn: document.getElementById('soundToggleBtn'),
        soundToggleLabel: document.getElementById('soundToggleLabel'),
        soundIconSlot: document.getElementById('soundIconSlot'),

        tabMenuBtn: document.getElementById('tabMenuBtn'),
        tabOrdersBtn: document.getElementById('tabOrdersBtn'),
        menuViewSection: document.getElementById('menuViewSection'),
        ordersViewSection: document.getElementById('ordersViewSection'),

        searchInput: document.getElementById('searchInput'),
        filterColdBtn: document.getElementById('filterColdBtn'),
        filterCaffeineBtn: document.getElementById('filterCaffeineBtn'),
        categoryTabs: document.getElementById('categoryTabs'),
        menuCountLabel: document.getElementById('menuCountLabel'),
        drinksGrid: document.getElementById('drinksGrid'),

        cartItemsContainer: document.getElementById('cartItemsContainer'),
        cartCountPill: document.getElementById('cartCountPill'),
        clearCartBtn: document.getElementById('clearCartBtn'),
        customerNameInput: document.getElementById('customerNameInput'),
        departmentInput: document.getElementById('departmentInput'),
        cartTotalAmount: document.getElementById('cartTotalAmount'),
        submitOrderBtn: document.getElementById('submitOrderBtn'),

        mobileCartSummary: document.getElementById('mobileCartSummary'),
        ordersTableBody: document.getElementById('ordersTableBody'),
        ordersModeHint: document.getElementById('ordersModeHint'),

        drinkModal: document.getElementById('drinkModal'),
        drinkModalTitle: document.getElementById('drinkModalTitle'),
        drinkModalBody: document.getElementById('drinkModalBody'),

        settingsModal: document.getElementById('settingsModal'),
        gasUrlInput: document.getElementById('gasUrlInput'),

        receiptModal: document.getElementById('receiptModal'),
        receiptContent: document.getElementById('receiptContent'),

        toastContainer: document.getElementById('toastContainer')
      };
    }

    renderAll(reason) {
      const state = this.store.state;
      this.renderHeader(state);
      this.renderTabs(state);
      if (reason === 'menu' || reason === 'filter' || reason === 'init') {
        this.renderFilters(state);
        this.renderCategories(state);
        this.renderDrinksGrid(state);
      }
      if (reason === 'cart' || reason === 'submitting' || reason === 'init') {
        this.renderCart(state);
      }
      if (reason === 'modal' || reason === 'draft') {
        this.renderDrinkModal(state);
      }
      if (reason === 'orders' || reason === 'tab' || reason === 'init') {
        this.renderOrdersBoard(state);
      }
      if (reason === 'receipt') {
        this.renderReceiptModal(state);
      }
    }

    renderHeader(state) {
      const mode = state.connectionMode;
      const isConnected = mode === 'gas-native' || mode === 'gas-remote';
      this.els.connectionBadge.classList.toggle('is-connected', isConnected);
      if (mode === 'gas-native') {
        this.els.connectionText.textContent = '已連線：Google 試算表 (內建)';
      } else if (mode === 'gas-remote') {
        this.els.connectionText.textContent = '已連線：Apps Script API';
      } else {
        this.els.connectionText.textContent = '展示模式（點擊設定試算表）';
      }

      this.els.soundToggleBtn.classList.toggle('is-active', state.soundEnabled);
      this.els.soundIconSlot.innerHTML = state.soundEnabled ? SVG_ICONS.soundOn : SVG_ICONS.soundOff;
      this.els.soundToggleLabel.textContent = state.soundEnabled ? '音效開' : '靜音';
    }

    renderTabs(state) {
      const isMenu = state.activeTab === 'menu';
      this.els.tabMenuBtn.classList.toggle('is-active', isMenu);
      this.els.tabOrdersBtn.classList.toggle('is-active', !isMenu);
      this.els.menuViewSection.classList.toggle('hidden', !isMenu);
      this.els.ordersViewSection.classList.toggle('hidden', isMenu);
    }

    renderFilters(state) {
      this.els.filterColdBtn.classList.toggle('is-active-cold', state.filterColdOnly);
      this.els.filterCaffeineBtn.classList.toggle('is-active-caffeine', state.filterCaffeineFree);
    }

    renderCategories(state) {
      const html = state.categories.map(function (cat) {
        const activeCls = cat === state.activeCategory ? 'is-active' : '';
        return '<button type="button" class="category-btn ' + activeCls + '" data-category="' + escapeHtml(cat) + '">' + escapeHtml(cat) + '</button>';
      }).join('');
      this.els.categoryTabs.innerHTML = html;
    }

    renderDrinksGrid(state) {
      const drinks = this.store.getFilteredDrinks();
      this.els.menuCountLabel.textContent = '共 ' + drinks.length + ' 項飲品';

      if (drinks.length === 0) {
        this.els.drinksGrid.innerHTML = '<div class="cart-empty" style="grid-column: 1 / -1;">找不到符合條件的飲品，請調整搜尋或篩選條件。</div>';
        return;
      }

      const cardsHtml = drinks.map(function (drink) {
        const sizes = drink.getAvailableSizes();
        const pricesHtml = sizes.map(function (s) {
          const label = s.label === '單一規格' ? '售價' : s.label;
          return '<span class="price-pill"><span class="price-size">' + escapeHtml(label) + '</span><span class="price-val">$' + s.price + '</span></span>';
        }).join('');

        let badgesHtml = '';
        if (drink.coldOnly) {
          badgesHtml += '<span class="badge badge-cold">' + SVG_ICONS.cold + ' 冷飲限定</span>';
        }
        if (drink.caffeineFree) {
          badgesHtml += '<span class="badge badge-caffeine-free">' + SVG_ICONS.leaf + ' 無咖啡因</span>';
        }

        return (
          '<article class="drink-card" data-drink-id="' + drink.id + '">' +
            '<div class="drink-card-top">' +
              '<span class="drink-category-tag">' + escapeHtml(drink.category) + '</span>' +
              '<h3 class="drink-name">' + escapeHtml(drink.name) + '</h3>' +
              (badgesHtml ? '<div class="drink-badges">' + badgesHtml + '</div>' : '') +
            '</div>' +
            '<div class="drink-card-bottom">' +
              '<div class="price-list">' + pricesHtml + '</div>' +
              '<button type="button" class="add-btn" data-open-drink="' + drink.id + '">+ 點餐</button>' +
            '</div>' +
          '</article>'
        );
      }).join('');

      this.els.drinksGrid.innerHTML = cardsHtml;
    }

    renderCart(state) {
      const summary = this.store.getCartSummary();
      this.els.cartCountPill.textContent = summary.totalCups + ' 杯';
      this.els.cartTotalAmount.textContent = '$' + summary.totalAmount;
      this.els.clearCartBtn.classList.toggle('hidden', state.cart.length === 0);
      this.els.mobileCartSummary.textContent = summary.totalCups + ' 杯｜$' + summary.totalAmount;

      if (this.els.customerNameInput.value !== state.customerName) {
        this.els.customerNameInput.value = state.customerName;
      }
      if (this.els.departmentInput.value !== state.department) {
        this.els.departmentInput.value = state.department;
      }

      this.els.submitOrderBtn.disabled = state.cart.length === 0 || state.isSubmitting;
      this.els.submitOrderBtn.textContent = state.isSubmitting
        ? '正在寫入試算表...'
        : '送出訂單並儲存至試算表';

      if (state.cart.length === 0) {
        this.els.cartItemsContainer.innerHTML = '<div class="cart-empty">尚未選擇飲品<br>點擊左側菜單即可開始客製化點餐</div>';
        return;
      }

      const itemsHtml = state.cart.map(function (item) {
        const toppingNames = item.toppings.length
          ? '｜加料：' + item.toppings.map(function (t) { return t.name; }).join('、')
          : '';
        const noteText = item.note ? '｜備註：' + item.note : '';
        return (
          '<div class="cart-item">' +
            '<div class="cart-item-top">' +
              '<span class="cart-item-name">' + escapeHtml(item.drink.name) + '</span>' +
              '<button type="button" class="cart-item-remove" data-remove-item="' + escapeHtml(item.uid) + '">移除</button>' +
            '</div>' +
            '<div class="cart-item-meta">' +
              escapeHtml(item.size + ' / ' + item.sugar + ' / ' + item.ice + toppingNames + noteText) +
            '</div>' +
            '<div class="cart-item-bottom">' +
              '<div class="qty-stepper">' +
                '<button type="button" class="qty-btn" data-qty-delta="-1" data-item-uid="' + escapeHtml(item.uid) + '">−</button>' +
                '<span class="qty-val">' + item.quantity + '</span>' +
                '<button type="button" class="qty-btn" data-qty-delta="1" data-item-uid="' + escapeHtml(item.uid) + '">+</button>' +
              '</div>' +
              '<span class="cart-item-price">$' + item.getSubtotal() + '</span>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      this.els.cartItemsContainer.innerHTML = itemsHtml;
    }

    renderDrinkModal(state) {
      const drink = state.selectedDrinkId ? this.store.getDrinkById(state.selectedDrinkId) : null;
      const draft = state.draft;

      if (!drink || !draft) {
        this.els.drinkModal.classList.add('hidden');
        return;
      }

      this.els.drinkModal.classList.remove('hidden');
      this.els.drinkModalTitle.textContent = drink.name;

      const fixed = drink.isFixedSpec();
      const sizes = drink.getAvailableSizes();
      const basePrice = drink.getPrice(draft.size) || 0;
      const toppingSum = draft.toppingIds.reduce((sum, tid) => {
        const t = this.store.getToppingById(tid);
        return sum + (t ? t.price : 0);
      }, 0);
      const totalPrice = (basePrice + toppingSum) * draft.quantity;

      const sizesHtml = sizes.map(function (s) {
        const active = s.label === draft.size ? 'is-selected' : '';
        return '<button type="button" class="option-pill ' + active + '" data-draft-size="' + escapeHtml(s.label) + '">' +
          escapeHtml(s.label) + ' ($' + s.price + ')</button>';
      }).join('');

      let customControlsHtml = '';
      if (fixed) {
        customControlsHtml = '<div class="fixed-spec-notice">此品項為固定規格，無須另外調整甜度、冰量與加料。</div>';
      } else {
        const sugarHtml = state.options.sugar_levels.map(function (lvl) {
          const active = lvl === draft.sugar ? 'is-selected' : '';
          return '<button type="button" class="option-pill ' + active + '" data-draft-sugar="' + escapeHtml(lvl) + '">' + escapeHtml(lvl) + '</button>';
        }).join('');

        const iceHtml = state.options.ice_levels.map(function (lvl) {
          const allowed = drink.isIceAllowed(lvl);
          const active = lvl === draft.ice ? 'is-selected' : '';
          const dis = allowed ? '' : 'disabled';
          return '<button type="button" class="option-pill ' + active + '" data-draft-ice="' + escapeHtml(lvl) + '" ' + dis + '>' + escapeHtml(lvl) + '</button>';
        }).join('');

        const toppingsHtml = state.toppings.map(function (t) {
          const compatible = t.isCompatibleWithIce(draft.ice);
          const selected = draft.toppingIds.indexOf(t.id) !== -1;
          const active = selected ? 'is-selected-yellow' : '';
          const dis = compatible ? '' : 'disabled';
          const coldTag = t.coldOnly ? ' (冷)' : '';
          return '<button type="button" class="option-pill ' + active + '" data-draft-topping="' + t.id + '" ' + dis + '>' +
            escapeHtml(t.name + coldTag) + ' +$' + t.price + '</button>';
        }).join('');

        customControlsHtml =
          '<div class="option-group">' +
            '<span class="option-label">甜度</span>' +
            '<div class="option-pills">' + sugarHtml + '</div>' +
          '</div>' +
          '<div class="option-group">' +
            '<span class="option-label">冰量' + (drink.coldOnly ? '（此飲品為冷飲限定）' : '') + '</span>' +
            '<div class="option-pills">' + iceHtml + '</div>' +
          '</div>' +
          '<div class="option-group">' +
            '<span class="option-label">加料配料（可複選）</span>' +
            '<div class="option-pills">' + toppingsHtml + '</div>' +
          '</div>';
      }

      this.els.drinkModalBody.innerHTML =
        '<div class="drink-modal-grid">' +
          '<div class="canvas-preview-box">' +
            '<canvas id="drinkPreviewCanvas" class="drink-preview-canvas" width="220" height="240"></canvas>' +
            '<p class="preview-caption">' + escapeHtml(draft.size + '｜' + draft.sugar + '｜' + draft.ice) + '</p>' +
          '</div>' +
          '<div>' +
            '<div class="option-group">' +
              '<span class="option-label">容量規格</span>' +
              '<div class="option-pills">' + sizesHtml + '</div>' +
            '</div>' +
            customControlsHtml +
            '<div class="option-group">' +
              '<span class="option-label">備註（選填）</span>' +
              '<input type="text" id="draftNoteInput" class="form-input" placeholder="例如：少珍珠、另附吸管" value="' + escapeHtml(draft.note) + '">' +
            '</div>' +
            '<div class="modal-footer-actions">' +
              '<div class="qty-stepper">' +
                '<button type="button" class="qty-btn" data-draft-qty="-1">−</button>' +
                '<span class="qty-val">' + draft.quantity + '</span>' +
                '<button type="button" class="qty-btn" data-draft-qty="1">+</button>' +
              '</div>' +
              '<button type="button" class="confirm-add-btn" id="confirmAddBtn">加入購物車｜$' + totalPrice + '</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      const canvasEl = document.getElementById('drinkPreviewCanvas');
      this.previewCanvas.setCanvas(canvasEl);
      this.previewCanvas.render(drink, draft, state.toppings);
    }

    renderOrdersBoard(state) {
      const modeText = state.connectionMode === 'demo'
        ? '目前顯示本機展示紀錄；設定 Google Apps Script 網址後可同步讀取試算表即時訂單。'
        : '資料來源：Google 試算表「訂單彙總」工作表';
      this.els.ordersModeHint.textContent = modeText;

      if (state.isLoadingOrders) {
        this.els.ordersTableBody.innerHTML = '<tr><td colspan="6" style="text-align:center;">正在讀取訂單紀錄...</td></tr>';
        return;
      }

      if (state.recentOrders.length === 0) {
        this.els.ordersTableBody.innerHTML = '<tr><td colspan="6" style="text-align:center; color: var(--text-muted);">目前尚無訂單紀錄</td></tr>';
        return;
      }

      this.els.ordersTableBody.innerHTML = state.recentOrders.map(function (o) {
        return (
          '<tr>' +
            '<td><strong>' + escapeHtml(o.customerName) + '</strong>' +
              (o.department ? '<br><small style="color:var(--text-muted)">' + escapeHtml(o.department) + '</small>' : '') +
            '</td>' +
            '<td>' + escapeHtml(o.summary) + '</td>' +
            '<td>' + o.totalCups + ' 杯</td>' +
            '<td><strong>$' + o.totalAmount + '</strong></td>' +
            '<td>' + escapeHtml(o.createdAt) + '</td>' +
            '<td><span class="badge badge-caffeine-free">' + escapeHtml(o.status) + '</span></td>' +
          '</tr>'
        );
      }).join('');
    }

    renderReceiptModal(state) {
      const r = state.lastReceipt;
      if (!r) {
        this.els.receiptModal.classList.add('hidden');
        return;
      }
      this.els.receiptModal.classList.remove('hidden');
      this.els.receiptContent.innerHTML =
        '<div class="receipt-box">' +
          '<div class="receipt-row"><span>訂單編號</span><strong>' + escapeHtml(r.orderId) + '</strong></div>' +
          '<div class="receipt-row"><span>訂購時間</span><span>' + escapeHtml(r.createdAt) + '</span></div>' +
          '<div class="receipt-row"><span>訂購人</span><strong>' + escapeHtml(r.customerName) + (r.department ? '（' + escapeHtml(r.department) + '）' : '') + '</strong></div>' +
          '<div class="receipt-row"><span>總杯數</span><strong>' + r.totalCups + ' 杯</strong></div>' +
          '<div class="receipt-row"><span>訂單總金額</span><strong style="color:var(--green-700);font-size:1.1rem;">$' + r.totalAmount + '</strong></div>' +
        '</div>' +
        '<p style="margin:0 0 8px;font-weight:800;color:var(--green-800);">訂購明細：</p>' +
        '<p style="margin:0 0 12px;font-size:0.9rem;color:var(--text-main);">' + escapeHtml(r.summary) + '</p>' +
        '<p style="margin:0;font-size:0.85rem;color:var(--text-muted);">' + escapeHtml(r.message) + '</p>';
    }

    openSettingsModal(currentUrl) {
      this.els.gasUrlInput.value = currentUrl || '';
      this.els.settingsModal.classList.remove('hidden');
    }

    closeSettingsModal() {
      this.els.settingsModal.classList.add('hidden');
    }

    showToast(message, isError) {
      const item = document.createElement('div');
      item.className = 'toast-item' + (isError ? ' is-error' : '');
      item.textContent = message;
      this.els.toastContainer.appendChild(item);
      global.setTimeout(function () {
        if (item.parentNode) item.parentNode.removeChild(item);
      }, 2800);
    }
  }

  DrinkApp.UIRenderer = UIRenderer;
})(window);
