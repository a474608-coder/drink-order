(function (global) {
  'use strict';

  const DrinkApp = (global.DrinkApp = global.DrinkApp || {});

  /**
   * 實體類別：飲品
   */
  class Drink {
    constructor(raw) {
      this.id = Number(raw.id);
      this.category = String(raw.category);
      this.name = String(raw.name);
      this.priceM = raw.price_m !== null && raw.price_m !== undefined ? Number(raw.price_m) : null;
      this.priceL = raw.price_l !== null && raw.price_l !== undefined ? Number(raw.price_l) : null;
      this.priceSingle = raw.price_single !== null && raw.price_single !== undefined ? Number(raw.price_single) : null;
      this.coldOnly = Boolean(raw.cold_only);
      this.caffeineFree = Boolean(raw.caffeine_free);
    }

    /** 取得可選規格陣列 */
    getAvailableSizes() {
      const sizes = [];
      if (this.priceM !== null) sizes.push({ label: 'M', price: this.priceM });
      if (this.priceL !== null) sizes.push({ label: 'L', price: this.priceL });
      if (this.priceSingle !== null) sizes.push({ label: '單一規格', price: this.priceSingle });
      return sizes;
    }

    /** 取得預設規格 */
    getDefaultSize() {
      if (this.priceL !== null) return 'L';
      if (this.priceM !== null) return 'M';
      return '單一規格';
    }

    /** 依規格取得單杯原價 */
    getPrice(size) {
      if (size === 'M' && this.priceM !== null) return this.priceM;
      if (size === 'L' && this.priceL !== null) return this.priceL;
      if (size === '單一規格' && this.priceSingle !== null) return this.priceSingle;
      return null;
    }

    /** 是否為固定規格（冰淇淋、家庭號鮮奶不調整甜度冰塊與加料） */
    isFixedSpec() {
      return this.category === '牧場鮮奶冰' || this.name.indexOf('家庭號') !== -1;
    }

    /** 檢查冰量選項是否允許 */
    isIceAllowed(iceLevel) {
      if (this.isFixedSpec()) return iceLevel === '固定';
      if (this.coldOnly && (iceLevel === '溫' || iceLevel === '熱')) {
        return false;
      }
      return true;
    }

    /** 推測飲品主色調（供 Canvas 繪圖渲染杯中飲品顏色使用） */
    getVisualPalette() {
      const n = this.name;
      if (n.indexOf('抹茶') !== -1) return { liquid: '#558B2F', foam: '#DCEDC8', accent: '#33691E' };
      if (n.indexOf('芋頭') !== -1) return { liquid: '#B39DDB', foam: '#EDE7F6', accent: '#7E57C2' };
      if (n.indexOf('芒果') !== -1 || n.indexOf('柳丁') !== -1 || n.indexOf('柚') !== -1) {
        return { liquid: '#FBC02D', foam: '#FFF9C4', accent: '#F57F17' };
      }
      if (n.indexOf('洛神') !== -1 || n.indexOf('蜜桃') !== -1 || n.indexOf('水果') !== -1) {
        return { liquid: '#E57373', foam: '#FFEBEE', accent: '#C62828' };
      }
      if (n.indexOf('黑糖') !== -1 || n.indexOf('冬瓜') !== -1 || n.indexOf('烏龍') !== -1 || n.indexOf('大麥') !== -1 || n.indexOf('蕎麥') !== -1) {
        return { liquid: '#A16938', foam: '#F5E6D3', accent: '#6D4C41' };
      }
      if (n.indexOf('青梅') !== -1 || n.indexOf('青檸') !== -1 || n.indexOf('檸檬') !== -1 || n.indexOf('青茶') !== -1 || n.indexOf('綠茶') !== -1 || n.indexOf('養樂多') !== -1) {
        return { liquid: '#9CCC65', foam: '#F1F8E9', accent: '#558B2F' };
      }
      if (n.indexOf('拿鐵') !== -1 || n.indexOf('鮮奶') !== -1 || n.indexOf('奶') !== -1) {
        return { liquid: '#D7B38C', foam: '#FFFDF8', accent: '#8D6E63' };
      }
      return { liquid: '#C66B3D', foam: '#FBE9E7', accent: '#8E3E18' };
    }
  }

  /**
   * 實體類別：加料項目
   */
  class Topping {
    constructor(raw) {
      this.id = Number(raw.id);
      this.name = String(raw.name);
      this.price = Number(raw.price);
      this.coldOnly = Boolean(raw.cold_only);
    }

    isCompatibleWithIce(iceLevel) {
      if (this.coldOnly && (iceLevel === '溫' || iceLevel === '熱')) {
        return false;
      }
      return true;
    }
  }

  /**
   * 實體類別：購物車項目
   */
  class CartItem {
    constructor({ uid, drink, size, sugar, ice, toppings, quantity, note }) {
      this.uid = uid || ('item_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7));
      this.drink = drink instanceof Drink ? drink : new Drink(drink);
      this.size = size;
      this.sugar = sugar;
      this.ice = ice;
      this.toppings = (toppings || []).map(function (t) {
        return t instanceof Topping ? t : new Topping(t);
      });
      this.quantity = Math.max(1, Number(quantity) || 1);
      this.note = String(note || '').trim();
    }

    /** 單杯價格（飲品基礎價 + 加料加價） */
    getUnitPrice() {
      const base = this.drink.getPrice(this.size) || 0;
      const toppingSum = this.toppings.reduce(function (sum, t) {
        return sum + t.price;
      }, 0);
      return base + toppingSum;
    }

    /** 項目小計 */
    getSubtotal() {
      return this.getUnitPrice() * this.quantity;
    }

    /** 序列化為送出訂單的 Payload */
    toOrderItemPayload() {
      return {
        drinkId: this.drink.id,
        drinkName: this.drink.name,
        size: this.size,
        sugar: this.sugar,
        ice: this.ice,
        toppingIds: this.toppings.map(function (t) { return t.id; }),
        quantity: this.quantity,
        note: this.note
      };
    }

    /** 序列化儲存於 localStorage */
    toJSON() {
      return {
        uid: this.uid,
        drinkId: this.drink.id,
        size: this.size,
        sugar: this.sugar,
        ice: this.ice,
        toppingIds: this.toppings.map(function (t) { return t.id; }),
        quantity: this.quantity,
        note: this.note
      };
    }
  }

  /**
   * 實體類別：訂單
   */
  class Order {
    constructor({ customerName, department, items }) {
      this.customerName = String(customerName || '').trim();
      this.department = String(department || '').trim();
      this.items = items || [];
    }

    getTotalCups() {
      return this.items.reduce(function (sum, item) {
        return sum + item.quantity;
      }, 0);
    }

    getTotalAmount() {
      return this.items.reduce(function (sum, item) {
        return sum + item.getSubtotal();
      }, 0);
    }

    validate() {
      if (!this.customerName) {
        return '請輸入訂購人姓名';
      }
      if (this.items.length === 0) {
        return '購物車目前沒有品項';
      }
      return null;
    }

    toPayload() {
      return {
        action: 'submitOrder',
        customerName: this.customerName,
        department: this.department,
        items: this.items.map(function (item) {
          return item.toOrderItemPayload();
        })
      };
    }
  }

  DrinkApp.Models = {
    Drink: Drink,
    Topping: Topping,
    CartItem: CartItem,
    Order: Order
  };
})(window);
