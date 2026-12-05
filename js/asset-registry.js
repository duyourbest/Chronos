const AssetRegistry = {
  sources: {
    tiles: "assets/tiles/world_tiles.png",
    hero: "assets/sprites/hero_5stage.png",
    pets: "assets/sprites/pets_15_4leg.png",
    monsters: "assets/sprites/monsters_12map.png",
    crops: "assets/items/crops.png",
    fish: "assets/items/fish.png"
  },
  images: {},
  frames: {
    hero: { x: 0, y: 0, w: 16, h: 24 },
    pet: { x: 0, y: 0, w: 24, h: 16 },
    monster: { x: 0, y: 0, w: 20, h: 20 }
  },

  registerFrame(key, frame) {
    this.frames[key] = { ...this.frames[key], ...frame };
  },

  loadAll() {
    Object.entries(this.sources).forEach(([key, src]) => {
      const img = new Image();
      img.onload = () => {
        this.images[key] = img;
      };
      img.onerror = () => {
        this.images[key] = null;
      };
      img.src = src;
    });
  },

  drawSlot(ctx, slotKey, x, y, w, h, fallbackColor, label) {
    const img = this.images[slotKey];
    const fr = this.frames[slotKey];
    if (img && img.complete && img.naturalWidth > 0 && fr) {
      ctx.drawImage(img, fr.x, fr.y, fr.w, fr.h, x, y, w, h);
      return;
    }
    ctx.fillStyle = fallbackColor;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "#101317";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
    if (label) {
      ctx.fillStyle = "#f4f2ea";
      ctx.font = "bold 9px monospace";
      ctx.fillText(label, x + 2, y + h - 3);
    }
  }
};
