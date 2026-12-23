(function (global) {
  'use strict';

  const DrinkApp = (global.DrinkApp = global.DrinkApp || {});

  /**
   * 狀態管理中心（單一資料來源 + 觀察者模式）
   */
  class OrderStore {
    constructor(menuJson, config) {
      const { Drink, Topping, CartItem } = DrinkApp.Models;
      this.config = config;
      this.listeners = [];

      this.state = {
        drinks: [],
        toppings: [],
        categories: ['全部'],
        options: {
          sugar_levels: [],
          ice_levels: []
        },
        activeCategory: '全部',
        searchQuery: '',
        filterColdOnly: false,
        filterCaffeineFree: false,
        cart: [],
        customerName: '',
        department: '',
        selectedDrinkId: null,
        draft: null,
        recentOrders: [],
        lastReceipt: null,
        gasUrl: '',
        connectionMode: 'demo',
        isSubmitting: false,
        isLoadingOrders: false,
        soundEnabled: true,
        activeTab: 'menu' // 'menu' | 'orders'
      };

      this._loadPreferences();
      this.setMenuData(menuJson);
      this._restoreCart();
    }

    subscribe(listener) {
      this.listeners.push(listener);
      return () => {
        this.listeners = this.listeners.filter(function (fn) {
          return fn !== listener;
        });
      };
    }

    notify(reason) {
      const snapshot = this.state;
      this.listeners.forEach(function (fn) {
        fn(snapshot, reason || 'update');
      });
    }

    setMenuData(menuJson) {
      const { Drink, Topping } = DrinkApp.Models;
      const drinks = (menuJson.drinks || []).map(function (d) {
        return new Drink(d);
      });
      const toppings = (menuJson.toppings || []).map(function (t) {
        return new Topping(t);
      });
      const categorySet = ['全部'];
      drinks.forEach(function (d) {
        if (categorySet.indexOf(d.category) === -1) {
          categorySet.push(d.category);
        }
      });

      this.state.drinks = drinks;
      this.state.toppings = toppings;
      this.state.categories = categorySet;
      this.state.options = menuJson.options || { sugar_levels: [], ice_levels: [] };
      this.notify('menu');
    }

    getDrinkById(id) {
      const numId = Number(id);
      return this.state.drinks.find(function (d) {
        return d.id === numId;
      }) || null;
    }

    getToppingById(id) {
      const numId = Number(id);
      return this.state.toppings.find(function (t) {
        return t.id === numId;
      }) || null;
    }

    getFilteredDrinks() {
      const { activeCategory, searchQuery, filterColdOnly, filterCaffeineFree } = this.state;
      const q = searchQuery.trim().toLowerCase();

      return this.state.drinks.filter(function (d) {
        if (activeCategory !== '全部' && d.category !== activeCategory) return false;
        if (filterColdOnly && !d.coldOnly) return false;
        if (filterCaffeineFree && !d.caffeineFree) return false;
        if (q && d.name.toLowerCase().indexOf(q) === -1 && d.category.toLowerCase().indexOf(q) === -1) {
          return false;
        }
        return true;
      });
    }

    setActiveTab(tab) {
      this.state.activeTab = tab;
      this.notify('tab');
    }

    setActiveCategory(category) {
      this.state.activeCategory = category;
      this.notify('filter');
    }

    setSearchQuery(query) {
      this.state.searchQuery = query;
      this.notify('filter');
    }

    toggleFilterColdOnly() {
      this.state.filterColdOnly = !this.state.filterColdOnly;
      this.notify('filter');
    }

    toggleFilterCaffeineFree() {
      this.state.filterCaffeineFree = !this.state.filterCaffeineFree;
      this.notify('filter');
    }

    openDrinkModal(drinkId) {
      const drink = this.getDrinkById(drinkId);
      if (!drink) return;
      const fixed = drink.isFixedSpec();
      this.state.selectedDrinkId = drink.id;
      this.state.draft = {
        drinkId: drink.id,
        size: drink.getDefaultSize(),
        sugar: fixed ? '固定' : '微糖',
        ice: fixed ? '固定' : '微冰',
        toppingIds: [],
        quantity: 1,
        note: ''
      };
      this.notify('modal');
    }

    closeDrinkModal() {
      this.state.selectedDrinkId = null;
      this.state.draft = null;
      this.notify('modal');
    }

    updateDraft(patch) {
      if (!this.state.draft) return;
      const drink = this.getDrinkById(this.state.draft.drinkId);
      const next = Object.assign({}, this.state.draft, patch);

      if (drink && !drink.isFixedSpec()) {
        const isWarmOrHot = next.ice === '溫' || next.ice === '熱';
        if (drink.coldOnly && isWarmOrHot) {
          next.ice = '微冰';
        }
        if (next.ice === '溫' || next.ice === '熱') {
          const validIds = [];
          next.toppingIds.forEach((tid) => {
            const t = this.getToppingById(tid);
            if (t && t.isCompatibleWithIce(next.ice)) {
              validIds.push(tid);
            }
          });
          next.toppingIds = validIds;
        }
      }
      next.quantity = Math.max(1, Math.min(99, Number(next.quantity) || 1));
      this.state.draft = next;
      this.notify('draft');
    }

    toggleDraftTopping(toppingId) {
      if (!this.state.draft) return;
      const tid = Number(toppingId);
      const topping = this.getToppingById(tid);
      if (!topping || !topping.isCompatibleWithIce(this.state.draft.ice)) {
        return false;
      }
      const exists = this.state.draft.toppingIds.indexOf(tid) !== -1;
      const nextIds = exists
        ? this.state.draft.toppingIds.filter(function (id) { return id !== tid; })
        : this.state.draft.toppingIds.concat([tid]);
      this.updateDraft({ toppingIds: nextIds });
      return true;
    }

    addDraftToCart() {
      const { CartItem } = DrinkApp.Models;
      if (!this.state.draft) return null;
      const drink = this.getDrinkById(this.state.draft.drinkId);
      if (!drink) return null;

      const toppings = this.state.draft.toppingIds
        .map((id) => this.getToppingById(id))
        .filter(Boolean);

      const newItem = new CartItem({
        drink: drink,
        size: this.state.draft.size,
        sugar: this.state.draft.sugar,
        ice: this.state.draft.ice,
        toppings: toppings,
        quantity: this.state.draft.quantity,
        note: this.state.draft.note
      });

      this.state.cart = this.state.cart.concat([newItem]);
      this.state.selectedDrinkId = null;
      this.state.draft = null;
      this._persistCart();
      this.notify('cart');
      return newItem;
    }

    updateCartItemQuantity(uid, delta) {
      const nextCart = [];
      this.state.cart.forEach(function (item) {
        if (item.uid === uid) {
          const nextQty = item.quantity + delta;
          if (nextQty > 0) {
            item.quantity = Math.min(99, nextQty);
            nextCart.push(item);
          }
        } else {
          nextCart.push(item);
        }
      });
      this.state.cart = nextCart;
      this._persistCart();
      this.notify('cart');
    }

    removeCartItem(uid) {
      this.state.cart = this.state.cart.filter(function (item) {
        return item.uid !== uid;
      });
      this._persistCart();
      this.notify('cart');
    }

    clearCart() {
      this.state.cart = [];
      this._persistCart();
      this.notify('cart');
    }

    setCustomerInfo(name, department) {
      if (name !== undefined) this.state.customerName = name;
      if (department !== undefined) this.state.department = department;
      try {
        global.localStorage.setItem(
          this.config.STORAGE_KEYS.CUSTOMER,
          JSON.stringify({
            customerName: this.state.customerName,
            department: this.state.department
          })
        );
      } catch (_) {}
    }

    setGasUrl(url) {
      const trimmed = String(url || '').trim();
      this.state.gasUrl = trimmed;
      try {
        global.localStorage.setItem(
          this.config.STORAGE_KEYS.GAS_URL,
          trimmed || '__DEMO__'
        );
      } catch (_) {}
      this.notify('connection');
    }

    setConnectionMode(mode) {
      this.state.connectionMode = mode;
      this.notify('connection');
    }

    setSubmitting(flag) {
      this.state.isSubmitting = Boolean(flag);
      this.notify('submitting');
    }

    setLoadingOrders(flag) {
      this.state.isLoadingOrders = Boolean(flag);
      this.notify('orders');
    }

    setRecentOrders(orders) {
      this.state.recentOrders = Array.isArray(orders) ? orders : [];
      this.notify('orders');
    }

    setLastReceipt(receipt) {
      this.state.lastReceipt = receipt;
      this.notify('receipt');
    }

    toggleSound() {
      this.state.soundEnabled = !this.state.soundEnabled;
      try {
        global.localStorage.setItem(
          this.config.STORAGE_KEYS.SOUND_ENABLED,
          this.state.soundEnabled ? '1' : '0'
        );
      } catch (_) {}
      this.notify('sound');
      return this.state.soundEnabled;
    }

    getCartSummary() {
      let totalCups = 0;
      let totalAmount = 0;
      this.state.cart.forEach(function (item) {
        totalCups += item.quantity;
        totalAmount += item.getSubtotal();
      });
      return { totalCups: totalCups, totalAmount: totalAmount };
    }

    _loadPreferences() {
      try {
        const savedUrl = global.localStorage.getItem(this.config.STORAGE_KEYS.GAS_URL);
        if (savedUrl === '__DEMO__') {
          this.state.gasUrl = '';
        } else {
          this.state.gasUrl = savedUrl || this.config.GAS_WEB_APP_URL || '';
        }

        const savedCustomer = global.localStorage.getItem(this.config.STORAGE_KEYS.CUSTOMER);
        if (savedCustomer) {
          const parsed = JSON.parse(savedCustomer);
          this.state.customerName = parsed.customerName || '';
          this.state.department = parsed.department || '';
        }

        const savedSound = global.localStorage.getItem(this.config.STORAGE_KEYS.SOUND_ENABLED);
        if (savedSound !== null) {
          this.state.soundEnabled = savedSound === '1';
        }
      } catch (_) {}
    }

    _persistCart() {
      try {
        const raw = this.state.cart.map(function (item) {
          return item.toJSON();
        });
        global.localStorage.setItem(this.config.STORAGE_KEYS.CART, JSON.stringify(raw));
      } catch (_) {}
    }

    _restoreCart() {
      const { CartItem } = DrinkApp.Models;
      try {
        const rawText = global.localStorage.getItem(this.config.STORAGE_KEYS.CART);
        if (!rawText) return;
        const rawList = JSON.parse(rawText);
        if (!Array.isArray(rawList)) return;

        const restored = [];
        rawList.forEach((entry) => {
          const drink = this.getDrinkById(entry.drinkId);
          if (!drink) return;
          const toppings = (entry.toppingIds || [])
            .map((tid) => this.getToppingById(tid))
            .filter(Boolean);
          restored.push(
            new CartItem({
              uid: entry.uid,
              drink: drink,
              size: entry.size,
              sugar: entry.sugar,
              ice: entry.ice,
              toppings: toppings,
              quantity: entry.quantity,
              note: entry.note
            })
          );
        });
        this.state.cart = restored;
      } catch (_) {}
    }
  }

  DrinkApp.OrderStore = OrderStore;
})(window);
