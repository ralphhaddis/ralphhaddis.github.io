(function () {
  var img = document.querySelector('.prose img[data-tint="true"]') || document.querySelector('.prose img');
  if (!img) return;

  function sampleColor() {
    try {
      var canvas = document.createElement('canvas');
      var size = 24;
      canvas.width = size;
      canvas.height = size;
      var ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      ctx.drawImage(img, 0, 0, size, size);
      var data = ctx.getImageData(0, 0, size, size).data;

      var rSum = 0, gSum = 0, bSum = 0, weightSum = 0;
      for (var i = 0; i < data.length; i += 4) {
        var r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
        if (a < 128) continue;

        var max = Math.max(r, g, b);
        var min = Math.min(r, g, b);
        var sat = max === 0 ? 0 : (max - min) / max;
        var lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

        // Favor saturated mid-tone pixels over pure black/white backgrounds
        if (lum < 0.08 || lum > 0.94) continue;
        var weight = 0.2 + sat * sat * 2.5;
        rSum += r * weight;
        gSum += g * weight;
        bSum += b * weight;
        weightSum += weight;
      }

      if (weightSum === 0) return;
      var rAvg = Math.round(rSum / weightSum);
      var gAvg = Math.round(gSum / weightSum);
      var bAvg = Math.round(bSum / weightSum);

      var root = document.documentElement;
      root.style.setProperty('--post-tint-r', String(rAvg));
      root.style.setProperty('--post-tint-g', String(gAvg));
      root.style.setProperty('--post-tint-b', String(bAvg));
      root.classList.add('has-post-tint');
    } catch (e) {
      // Silently ignore if canvas is tainted or unsupported.
    }
  }

  if (img.complete && img.naturalWidth > 0) {
    sampleColor();
  } else {
    img.addEventListener('load', sampleColor, { once: true });
  }
})();
