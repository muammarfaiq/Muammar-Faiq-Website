(function () {
  var canvas = document.getElementById("game");
  var status = document.getElementById("status");
  var src = document.body.getAttribute("data-riv");
  var artboard = document.body.getAttribute("data-artboard") || undefined;
  var stateMachine = document.body.getAttribute("data-sm") || undefined;

  function fail(err) {
    status.textContent = "THE GAME COULD NOT BE LOADED";
    if (err) console.error(err);
  }
  if (typeof rive === "undefined" || !src) {
    fail();
    return;
  }

  var file = new rive.RiveFile({ src: src });
  file.init().then(function () {
    var game = new rive.Rive({
      riveFile: file,
      canvas: canvas,
      artboard: artboard,
      stateMachine: stateMachine,
      autoplay: true,
      autoBind: true,
      layout: new rive.Layout({ fit: rive.Fit.Layout }),
      focusOptions: { allowFocusInterrupt: true },
      onLoad: function () {
        status.remove();
        game.resizeDrawingSurfaceToCanvas();
        canvas.focus({ preventScroll: true });
      },
      onLoadError: fail
    });
    window.addEventListener("resize", function () { game.resizeDrawingSurfaceToCanvas(); });
    canvas.addEventListener("pointerdown", function () { canvas.focus({ preventScroll: true }); });
  }).catch(fail);
})();
