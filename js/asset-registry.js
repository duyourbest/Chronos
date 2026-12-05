var AssetRegistry = {
  loaded: false,

  loadAll() {
    this.loaded = true;
    return true;
  },

  drawSlot(ctx, slotName, x, y, w, h, fillColor, badgeText) {
    if (!ctx) return;
    ctx.save();
    ctx.fillStyle = fillColor || "#4f86c6";
    ctx.fillRect(x + 2, y + 2, Math.max(8, w - 4), Math.max(8, h - 4));
    ctx.strokeStyle = "#101317";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 2, y + 2, Math.max(8, w - 4), Math.max(8, h - 4));

    if (badgeText) {
      ctx.fillStyle = "#f4f7fb";
      ctx.font = "bold 9px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(badgeText), x + w / 2, y + h / 2);
    }
    ctx.restore();
  }
};

if (typeof window !== "undefined") {
  window.AssetRegistry = AssetRegistry;
}
