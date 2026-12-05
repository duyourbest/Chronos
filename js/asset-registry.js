const AssetRegistry = {
  loaded: false,

  loadAll() {
    this.loaded = true;
    return true;
  },

  drawSlot(ctx, category, x, y, w, h, color, label) {
    if (!ctx) return;
    ctx.save();
    ctx.fillStyle = color || "#4f86c6";
    ctx.fillRect(x + 4, y + 4, Math.max(8, w - 8), Math.max(8, h - 8));
    ctx.strokeStyle = "#101317";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 4, y + 4, Math.max(8, w - 8), Math.max(8, h - 8));

    if (label) {
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 9px monospace";
      ctx.fillText(label, x + 4, y + h + 10);
    }
    ctx.restore();
  }
};
