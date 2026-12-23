(function (global) {
  'use strict';
  const DrinkApp = (global.DrinkApp = global.DrinkApp || {});
  DrinkApp.MENU_DATA = {
  "menu_info": {
    "source": "飲料菜單.png",
    "currency": "TWD",
    "legend": {
      "cold_only": "冷飲限定",
      "caffeine_free": "無咖啡因"
    }
  },
  "drinks": [
    {
      "id": 1,
      "category": "愛茶的牛",
      "name": "水之森玄米抹茶 (日本直送)",
      "price_m": null,
      "price_l": 50,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 2,
      "category": "愛茶的牛",
      "name": "娜杯紅茶",
      "price_m": null,
      "price_l": 40,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 3,
      "category": "愛茶的牛",
      "name": "伯爵/大正紅茶",
      "price_m": null,
      "price_l": 35,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 4,
      "category": "愛茶的牛",
      "name": "原片初露青茶",
      "price_m": null,
      "price_l": 35,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 5,
      "category": "愛茶的牛",
      "name": "茉莉原淬綠茶",
      "price_m": null,
      "price_l": 35,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 6,
      "category": "愛茶的牛",
      "name": "琥珀高峰烏龍",
      "price_m": null,
      "price_l": 35,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 7,
      "category": "牧場鮮奶茶",
      "name": "娜杯紅茶拿鐵",
      "price_m": 55,
      "price_l": 65,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 8,
      "category": "牧場鮮奶茶",
      "name": "伯爵紅茶拿鐵",
      "price_m": 50,
      "price_l": 60,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 9,
      "category": "牧場鮮奶茶",
      "name": "大正紅茶拿鐵",
      "price_m": 50,
      "price_l": 60,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 10,
      "category": "牧場鮮奶茶",
      "name": "琥珀烏龍拿鐵",
      "price_m": 50,
      "price_l": 60,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 11,
      "category": "牧場鮮奶茶",
      "name": "茉香綠茶拿鐵",
      "price_m": 50,
      "price_l": 60,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 12,
      "category": "牧場鮮奶茶",
      "name": "原片青茶拿鐵",
      "price_m": 50,
      "price_l": 60,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 13,
      "category": "牧場鮮奶茶",
      "name": "珍珠紅茶拿鐵 (伯爵/大正)",
      "price_m": 60,
      "price_l": 70,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 14,
      "category": "牧場鮮奶茶",
      "name": "珍珠娜杯紅茶拿鐵",
      "price_m": 65,
      "price_l": 75,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 15,
      "category": "綠光牧場鮮奶",
      "name": "芋頭鮮奶",
      "price_m": 65,
      "price_l": 85,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": true
    },
    {
      "id": 16,
      "category": "綠光牧場鮮奶",
      "name": "珍珠鮮奶",
      "price_m": 65,
      "price_l": 85,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": true
    },
    {
      "id": 17,
      "category": "綠光牧場鮮奶",
      "name": "手炒黑糖鮮奶",
      "price_m": 65,
      "price_l": 85,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": true
    },
    {
      "id": 18,
      "category": "綠光牧場鮮奶",
      "name": "嫩仙草凍奶",
      "price_m": 65,
      "price_l": 85,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": true
    },
    {
      "id": 19,
      "category": "綠光牧場鮮奶",
      "name": "玄米抹茶鮮奶",
      "price_m": 65,
      "price_l": 85,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 20,
      "category": "綠光牧場鮮奶",
      "name": "綠光純鮮奶家庭號",
      "price_m": null,
      "price_l": null,
      "price_single": 169,
      "cold_only": false,
      "caffeine_free": true
    },
    {
      "id": 21,
      "category": "手作特調",
      "name": "海鹽芒果綠",
      "price_m": null,
      "price_l": 65,
      "price_single": null,
      "cold_only": true,
      "caffeine_free": false
    },
    {
      "id": 22,
      "category": "手作特調",
      "name": "島嶼芒果青梅綠",
      "price_m": null,
      "price_l": 65,
      "price_single": null,
      "cold_only": true,
      "caffeine_free": false
    },
    {
      "id": 23,
      "category": "手作特調",
      "name": "熱帶水果氣泡",
      "price_m": null,
      "price_l": 75,
      "price_single": null,
      "cold_only": true,
      "caffeine_free": true
    },
    {
      "id": 24,
      "category": "手作特調",
      "name": "蜜桃烏龍",
      "price_m": null,
      "price_l": 70,
      "price_single": null,
      "cold_only": true,
      "caffeine_free": false
    },
    {
      "id": 25,
      "category": "手作特調",
      "name": "蜜桃茉莉",
      "price_m": null,
      "price_l": 70,
      "price_single": null,
      "cold_only": true,
      "caffeine_free": false
    },
    {
      "id": 26,
      "category": "手作特調",
      "name": "熟釀青梅綠",
      "price_m": null,
      "price_l": 60,
      "price_single": null,
      "cold_only": true,
      "caffeine_free": false
    },
    {
      "id": 27,
      "category": "手作特調",
      "name": "熟釀青梅檸",
      "price_m": null,
      "price_l": 60,
      "price_single": null,
      "cold_only": true,
      "caffeine_free": true
    },
    {
      "id": 28,
      "category": "手作特調",
      "name": "白甘蔗青茶",
      "price_m": null,
      "price_l": 70,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 29,
      "category": "手作特調",
      "name": "冬瓜青茶",
      "price_m": null,
      "price_l": 55,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 30,
      "category": "手作特調",
      "name": "冬瓜檸檬/麥茶",
      "price_m": null,
      "price_l": 55,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": true
    },
    {
      "id": 31,
      "category": "手作特調",
      "name": "柳丁綠茶/青茶",
      "price_m": null,
      "price_l": 65,
      "price_single": null,
      "cold_only": true,
      "caffeine_free": false
    },
    {
      "id": 32,
      "category": "手作特調",
      "name": "青檸香茶",
      "price_m": null,
      "price_l": 70,
      "price_single": null,
      "cold_only": true,
      "caffeine_free": false
    },
    {
      "id": 33,
      "category": "手作特調",
      "name": "香柚綠茶",
      "price_m": null,
      "price_l": 60,
      "price_single": null,
      "cold_only": true,
      "caffeine_free": false
    },
    {
      "id": 34,
      "category": "手作特調",
      "name": "柚蜜白玉",
      "price_m": null,
      "price_l": 70,
      "price_single": null,
      "cold_only": true,
      "caffeine_free": false
    },
    {
      "id": 35,
      "category": "手作特調",
      "name": "蜂蜜檸檬晶凍",
      "price_m": null,
      "price_l": 60,
      "price_single": null,
      "cold_only": true,
      "caffeine_free": false
    },
    {
      "id": 36,
      "category": "手作特調",
      "name": "養樂多綠",
      "price_m": null,
      "price_l": 55,
      "price_single": null,
      "cold_only": true,
      "caffeine_free": false
    },
    {
      "id": 37,
      "category": "手作特調",
      "name": "冰萃柳丁/檸檬",
      "price_m": null,
      "price_l": 65,
      "price_single": null,
      "cold_only": true,
      "caffeine_free": false
    },
    {
      "id": 38,
      "category": "手作特調",
      "name": "冰糖洛神梅",
      "price_m": null,
      "price_l": 50,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": true
    },
    {
      "id": 39,
      "category": "無咖啡因",
      "name": "輕纖蕎麥茶",
      "price_m": null,
      "price_l": 45,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": true
    },
    {
      "id": 40,
      "category": "無咖啡因",
      "name": "輕纖蕎麥拿鐵",
      "price_m": 65,
      "price_l": 75,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": true
    },
    {
      "id": 41,
      "category": "無咖啡因",
      "name": "原鄉冬瓜茶",
      "price_m": null,
      "price_l": 40,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": true
    },
    {
      "id": 42,
      "category": "無咖啡因",
      "name": "焙香決明大麥",
      "price_m": null,
      "price_l": 35,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": true
    },
    {
      "id": 43,
      "category": "無咖啡因",
      "name": "焙香大麥拿鐵",
      "price_m": 50,
      "price_l": 60,
      "price_single": null,
      "cold_only": false,
      "caffeine_free": true
    },
    {
      "id": 44,
      "category": "牧場鮮奶冰",
      "name": "紅茶拿鐵冰淇淋",
      "price_m": null,
      "price_l": null,
      "price_single": 65,
      "cold_only": false,
      "caffeine_free": false
    },
    {
      "id": 45,
      "category": "牧場鮮奶冰",
      "name": "愛文芒果歐蕾冰淇淋",
      "price_m": null,
      "price_l": null,
      "price_single": 70,
      "cold_only": false,
      "caffeine_free": false
    }
  ],
  "toppings": [
    {
      "id": 1,
      "name": "珍珠",
      "price": 10,
      "cold_only": false
    },
    {
      "id": 2,
      "name": "仙草凍",
      "price": 10,
      "cold_only": false
    },
    {
      "id": 3,
      "name": "綠茶凍",
      "price": 10,
      "cold_only": false
    },
    {
      "id": 4,
      "name": "脆啵啵球",
      "price": 15,
      "cold_only": true
    },
    {
      "id": 5,
      "name": "蜂蜜黑糖粉粿",
      "price": 15,
      "cold_only": true
    }
  ],
  "options": {
    "sugar_levels": [
      "正常糖",
      "少糖",
      "半糖",
      "微糖",
      "無糖"
    ],
    "ice_levels": [
      "正常",
      "少冰",
      "微冰",
      "去冰",
      "溫",
      "熱"
    ]
  }
};
})(window);
