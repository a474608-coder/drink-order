(function (global) {
  'use strict';

  const DrinkApp = (global.DrinkApp = global.DrinkApp || {});

  /**
   * HTML5 Canvas 扁平化品牌徽章繪製器
   */
  class BrandCanvas {
    constructor(canvasEl) {
      this.canvas = canvasEl;
      this.ctx = canvasEl ? canvasEl.getContext('2d') : null;
      this.tick = 0;
      this.rafId = null;
    }

    start() {
      if (!this.ctx) return;
      const loop = () => {
        this.tick += 0.03;
        this.draw();
        this.rafId = global.requestAnimationFrame(loop);
      };
      loop();
    }

    stop() {
      if (this.rafId) {
        global.cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    draw() {
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      const floatY = Math.sin(this.tick) * 2.5;

      ctx.clearRect(0, 0, w, h);

      // 外圈：扁平深綠圓底
      ctx.fillStyle = '#1F6E43';
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, w / 2 - 4, 0, Math.PI * 2);
      ctx.fill();

      // 內圈黃色扁平環飾
      ctx.strokeStyle = '#F7C948';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, w / 2 - 10, -Math.PI * 0.85, Math.PI * 0.25);
      ctx.stroke();

      ctx.save();
      ctx.translate(w / 2, h / 2 + floatY);

      // 扁平吸管（黃色）
      ctx.fillStyle = '#F7C948';
      ctx.beginPath();
      ctx.moveTo(4, -36);
      ctx.lineTo(12, -36);
      ctx.lineTo(7, -14);
      ctx.lineTo(-1, -14);
      ctx.closePath();
      ctx.fill();

      // 杯身（純白扁平梯形）
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(-18, -16);
      ctx.lineTo(18, -16);
      ctx.lineTo(13, 24);
      ctx.lineTo(-13, 24);
      ctx.closePath();
      ctx.fill();

      // 杯內茶湯（淺綠扁平區塊）
      ctx.fillStyle = '#74C69D';
      ctx.beginPath();
      ctx.moveTo(-15, -2);
      ctx.lineTo(15, -2);
      ctx.lineTo(11, 20);
      ctx.lineTo(-11, 20);
      ctx.closePath();
      ctx.fill();

      // 珍珠（深綠小圓點）
      ctx.fillStyle = '#1B4332';
      [-6, 0, 6, -3, 3].forEach(function (px, idx) {
        const py = idx < 3 ? 16 : 11;
        ctx.beginPath();
        ctx.arc(px, py, 2.3, 0, Math.PI * 2);
        ctx.fill();
      });

      // 杯蓋（扁平黃色蓋條）
      ctx.fillStyle = '#F7C948';
      ctx.fillRect(-20, -21, 40, 6);

      // 漂浮綠葉（象徵天然茶葉）
      ctx.fillStyle = '#B7E4C7';
      ctx.beginPath();
      ctx.ellipse(-20, -26, 7, 3.5, -0.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  /**
   * HTML5 Canvas 即時客製化飲品預覽繪圖器
   */
  class DrinkPreviewCanvas {
    constructor(canvasEl) {
      this.canvas = canvasEl;
      this.ctx = canvasEl ? canvasEl.getContext('2d') : null;
    }

    setCanvas(canvasEl) {
      this.canvas = canvasEl;
      this.ctx = canvasEl ? canvasEl.getContext('2d') : null;
    }

    render(drink, draft, toppingsList) {
      if (!this.ctx || !drink || !draft) return;
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      ctx.clearRect(0, 0, w, h);

      // 扁平柔和圓形背景
      ctx.fillStyle = '#E8F5E9';
      ctx.beginPath();
      ctx.arc(w / 2, h / 2 + 6, 86, 0, Math.PI * 2);
      ctx.fill();

      // 固定規格：冰淇淋或家庭號鮮奶獨立繪製
      if (drink.category === '牧場鮮奶冰') {
        this._drawIceCream(ctx, w, h, drink);
        return;
      }
      if (drink.name.indexOf('家庭號') !== -1) {
        this._drawMilkBottle(ctx, w, h);
        return;
      }

      const palette = drink.getVisualPalette();
      const isLarge = draft.size === 'L';
      const cupTopY = isLarge ? 56 : 74;
      const cupBottomY = 196;
      const topHalfW = isLarge ? 44 : 40;
      const botHalfW = isLarge ? 30 : 28;
      const cx = w / 2;

      // 1. 扁平吸管（冷飲用綠色，溫熱飲不插粗吸管改用淺黃杯塞）
      const isWarmOrHot = draft.ice === '溫' || draft.ice === '熱';
      if (!isWarmOrHot) {
        ctx.fillStyle = '#1F6E43';
        ctx.beginPath();
        ctx.moveTo(cx + 8, cupTopY - 34);
        ctx.lineTo(cx + 16, cupTopY - 34);
        ctx.lineTo(cx + 10, cupTopY);
        ctx.lineTo(cx + 2, cupTopY);
        ctx.closePath();
        ctx.fill();
      } else {
        // 溫/熱飲上方扁平蒸氣線
        ctx.strokeStyle = '#F7C948';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        [-14, 0, 14].forEach(function (ox) {
          ctx.beginPath();
          ctx.moveTo(cx + ox, cupTopY - 14);
          ctx.quadraticCurveTo(cx + ox - 5, cupTopY - 24, cx + ox, cupTopY - 34);
          ctx.stroke();
        });
      }

      // 2. 杯身輪廓（純白底 + 深綠扁平邊框）
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(cx - topHalfW, cupTopY);
      ctx.lineTo(cx + topHalfW, cupTopY);
      ctx.lineTo(cx + botHalfW, cupBottomY);
      ctx.lineTo(cx - botHalfW, cupBottomY);
      ctx.closePath();
      ctx.fill();

      // 3. 飲品液體填充
      const liquidTopY = cupTopY + 14;
      const ratio = (liquidTopY - cupTopY) / (cupBottomY - cupTopY);
      const liqHalfW = topHalfW - (topHalfW - botHalfW) * ratio - 3;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - liqHalfW, liquidTopY);
      ctx.lineTo(cx + liqHalfW, liquidTopY);
      ctx.lineTo(cx + botHalfW - 3, cupBottomY - 3);
      ctx.lineTo(cx - botHalfW + 3, cupBottomY - 3);
      ctx.closePath();
      ctx.clip();

      ctx.fillStyle = palette.liquid;
      ctx.fillRect(0, liquidTopY, w, cupBottomY - liquidTopY);

      // 奶泡/表層扁平色帶
      ctx.fillStyle = palette.foam;
      ctx.fillRect(0, liquidTopY, w, 10);

      // 4. 冰塊繪製（依冰量調整冰塊數量）
      const iceCountMap = {
        '正常': 5,
        '少冰': 3,
        '微冰': 2,
        '去冰': 0,
        '溫': 0,
        '熱': 0
      };
      const iceCount = iceCountMap[draft.ice] || 0;
      const icePositions = [
        { x: cx - 18, y: liquidTopY + 12, r: 0.15 },
        { x: cx + 4, y: liquidTopY + 10, r: -0.2 },
        { x: cx - 6, y: liquidTopY + 26, r: 0.08 },
        { x: cx + 16, y: liquidTopY + 24, r: 0.25 },
        { x: cx - 22, y: liquidTopY + 30, r: -0.15 }
      ];
      for (let i = 0; i < iceCount; i++) {
        const pos = icePositions[i];
        ctx.save();
        ctx.translate(pos.x, pos.y);
        ctx.rotate(pos.r);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
        ctx.fillRect(-7, -7, 14, 14);
        ctx.strokeStyle = '#B2EBF2';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-7, -7, 14, 14);
        ctx.restore();
      }

      // 5. 加料視覺繪製
      const selectedToppings = (draft.toppingIds || []).map(function (id) {
        return toppingsList.find(function (t) { return t.id === id; });
      }).filter(Boolean);

      selectedToppings.forEach(function (t, tIdx) {
        const baseY = cupBottomY - 12 - tIdx * 11;
        if (t.name === '珍珠') {
          ctx.fillStyle = '#3E2723';
          for (let px = -18; px <= 18; px += 9) {
            ctx.beginPath();
            ctx.arc(cx + px, baseY, 4, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (t.name === '仙草凍') {
          ctx.fillStyle = '#263238';
          for (let gx = -18; gx <= 12; gx += 12) {
            ctx.fillRect(cx + gx, baseY - 5, 9, 9);
          }
        } else if (t.name === '綠茶凍') {
          ctx.fillStyle = '#66BB6A';
          for (let jx = -18; jx <= 12; jx += 12) {
            ctx.fillRect(cx + jx, baseY - 5, 9, 9);
          }
        } else if (t.name === '脆啵啵球') {
          ctx.fillStyle = '#FFF9C4';
          ctx.strokeStyle = '#FBC02D';
          ctx.lineWidth = 1.5;
          for (let bx = -18; bx <= 18; bx += 9) {
            ctx.beginPath();
            ctx.arc(cx + bx, baseY, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        } else if (t.name === '蜂蜜黑糖粉粿') {
          ctx.fillStyle = '#FFB300';
          for (let fx = -16; fx <= 14; fx += 11) {
            ctx.fillRect(cx + fx, baseY - 5, 8, 8);
          }
        }
      });

      ctx.restore();

      // 6. 杯身外框描邊
      ctx.strokeStyle = '#1F6E43';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - topHalfW, cupTopY);
      ctx.lineTo(cx + topHalfW, cupTopY);
      ctx.lineTo(cx + botHalfW, cupBottomY);
      ctx.lineTo(cx - botHalfW, cupBottomY);
      ctx.closePath();
      ctx.stroke();

      // 7. 扁平杯蓋（黃色）
      ctx.fillStyle = '#F7C948';
      ctx.fillRect(cx - topHalfW - 4, cupTopY - 8, (topHalfW + 4) * 2, 10);
      ctx.strokeStyle = '#1F6E43';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(cx - topHalfW - 4, cupTopY - 8, (topHalfW + 4) * 2, 10);

      // 8. 規格標籤徽章（M / L）
      ctx.fillStyle = '#1F6E43';
      ctx.beginPath();
      ctx.arc(cx + topHalfW + 14, cupTopY + 26, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F7C948';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(draft.size, cx + topHalfW + 14, cupTopY + 27);
    }

    _drawMilkBottle(ctx, w, h) {
      const cx = w / 2;
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#1F6E43';
      ctx.lineWidth = 3;

      // 家庭號鮮奶瓶身
      ctx.beginPath();
      ctx.moveTo(cx - 16, 48);
      ctx.lineTo(cx + 16, 48);
      ctx.lineTo(cx + 34, 88);
      ctx.lineTo(cx + 34, 196);
      ctx.lineTo(cx - 34, 196);
      ctx.lineTo(cx - 34, 88);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 黃色瓶蓋
      ctx.fillStyle = '#F7C948';
      ctx.fillRect(cx - 18, 36, 36, 12);
      ctx.strokeRect(cx - 18, 36, 36, 12);

      // 綠白貼紙標籤
      ctx.fillStyle = '#2E8B57';
      ctx.fillRect(cx - 26, 110, 52, 46);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('綠光鮮奶', cx, 130);
      ctx.fillStyle = '#F7C948';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.fillText('家庭號', cx, 148);
    }

    _drawIceCream(ctx, w, h, drink) {
      const cx = w / 2;
      const isMango = drink.name.indexOf('芒果') !== -1;

      // 冰棒棍
      ctx.fillStyle = '#F7C948';
      ctx.strokeStyle = '#1F6E43';
      ctx.lineWidth = 3;
      ctx.fillRect(cx - 8, 154, 16, 42);
      ctx.strokeRect(cx - 8, 154, 16, 42);

      // 冰棒主體
      ctx.fillStyle = isMango ? '#FBC02D' : '#D7B38C';
      ctx.beginPath();
      ctx.arc(cx, 92, 34, Math.PI, 0);
      ctx.lineTo(cx + 34, 154);
      ctx.lineTo(cx - 34, 154);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 扁平白奶霜紋
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx - 12, 92, 10, 0, Math.PI * 2);
      ctx.arc(cx + 8, 104, 12, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  DrinkApp.Canvas = {
    BrandCanvas: BrandCanvas,
    DrinkPreviewCanvas: DrinkPreviewCanvas
  };
})(window);
