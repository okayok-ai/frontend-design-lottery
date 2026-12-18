/* 四境 · FOUR WORLDS — gallery interactions */
(() => {
  "use strict";

  const exhibition = document.getElementById("exhibition");
  const worlds = Array.from(exhibition.querySelectorAll(".world"));
  const directLinks = Array.from(document.querySelectorAll(".direct a[data-direct]"));
  const guide = document.getElementById("guideDialog");
  const openGuide = document.getElementById("openGuide");
  const closeGuide = document.getElementById("closeGuide");
  const floorText = document.getElementById("floorText");

  const worldsMeta = {
    tea: {
      name: "01 山屿茶事",
      line: "枕山而居，以一碗茶安顿时间",
      floor: "01 山屿茶事 — 宣纸、松烟与一盏慢茶"
    },
    axiom: {
      name: "02 AXIOM",
      line: "让策略、设计与代码成为同一道信号",
      floor: "02 AXIOM — 在噪声里，制造清晰的信号"
    },
    orelia: {
      name: "03 ORÉLIA",
      line: "在鎏金的夜色里，调一支属于你的香",
      floor: "03 ORÉLIA — 黑曜石、鎏金线与一支私人香"
    },
    kern: {
      name: "04 KERN",
      line: "网格之上，为当下重新排版",
      floor: "04 KERN — 粗黑字、工业橙与严密的编辑秩序"
    }
  };

  const floorDefault = "四境并置 · 请选择一境靠近";
  const desktopQuery = window.matchMedia("(min-width: 901px)");
  const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");

  let activeKey = "";
  let resetTimer = 0;
  let parallaxFrame = 0;
  let lastPointer = null;

  const canPreview = () => desktopQuery.matches && hoverQuery.matches;
  const hasFocusInside = () => exhibition.contains(document.activeElement);
  const hasHoverInside = () => exhibition.matches(":hover");

  function clearParallax(exceptKey) {
    worlds.forEach((world) => {
      if (world.dataset.world === exceptKey) return;
      world.style.removeProperty("--mx");
      world.style.removeProperty("--my");
    });
  }

  function paintState(key) {
    activeKey = key || "";
    exhibition.classList.toggle("has-active", Boolean(activeKey));
    exhibition.dataset.active = activeKey;

    worlds.forEach((world) => {
      world.classList.toggle("is-active", world.dataset.world === activeKey);
    });
    directLinks.forEach((link) => {
      const on = link.dataset.direct === activeKey;
      link.classList.toggle("is-previewing", on);
      if (on) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });

    if (activeKey && worldsMeta[activeKey]) {
      const item = worldsMeta[activeKey];
      floorText.textContent = `${item.floor} · 点击入境`;
    } else {
      floorText.textContent = floorDefault;
    }
    if (!activeKey) clearParallax("");
  }

  function setActive(key, options = {}) {
    if (!desktopQuery.matches) return;
    if (!hoverQuery.matches && !options.force) return;
    window.clearTimeout(resetTimer);
    if (activeKey === (key || "")) {
      paintState(key || "");
      return;
    }
    clearParallax(key);
    paintState(key || "");
  }

  function scheduleReset(delay = 140) {
    window.clearTimeout(resetTimer);
    resetTimer = window.setTimeout(() => {
      if (hasFocusInside() || hasHoverInside() || guide.open) return;
      if (document.querySelector(".direct:hover")) return;
      setActive("");
    }, delay);
  }

  // Hovering a panel opens its world; moving between panels changes the active one.
  worlds.forEach((world) => {
    const key = world.dataset.world;

    world.addEventListener("pointerenter", (event) => {
      if (!canPreview() || event.pointerType === "touch") return;
      setActive(key);
    });

    world.addEventListener("pointerleave", () => {
      world.style.setProperty("--mx", "0");
      world.style.setProperty("--my", "0");
    });

    world.addEventListener("focus", () => {
      if (desktopQuery.matches && hoverQuery.matches) setActive(key);
    });
  });

  document.querySelectorAll(".direct a[data-direct]").forEach((link) => {
    const key = link.dataset.direct;
    link.addEventListener("pointerenter", () => {
      if (hoverQuery.matches) setActive(key);
    });
    link.addEventListener("focus", () => {
      if (desktopQuery.matches && hoverQuery.matches) setActive(key);
    });
    link.addEventListener("pointerleave", () => scheduleReset());
  });

  // Leaving the gallery (and not tabbing inside it) returns the room to its four equal doors.
  exhibition.addEventListener("pointerleave", () => {
    scheduleReset(180);
  });
  exhibition.addEventListener("focusout", (event) => {
    if (!event.relatedTarget || !exhibition.contains(event.relatedTarget)) {
      scheduleReset(120);
    }
  });

  // Gentle pointer parallax for hero artwork. Only the active world receives values.
  exhibition.addEventListener("pointermove", (event) => {
    if (!canPreview() || !activeKey || event.pointerType === "touch") return;
    const world = event.target.closest(".world");
    if (!world || world.dataset.world !== activeKey) return;
    lastPointer = { world, x: event.clientX, y: event.clientY };
    if (parallaxFrame) return;
    parallaxFrame = window.requestAnimationFrame(() => {
      parallaxFrame = 0;
      if (!lastPointer) return;
      const rect = lastPointer.world.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, ((lastPointer.x - rect.left) / rect.width - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, ((lastPointer.y - rect.top) / rect.height - 0.5) * 2));
      lastPointer.world.style.setProperty("--mx", nx.toFixed(3));
      lastPointer.world.style.setProperty("--my", ny.toFixed(3));
    });
  });

  // Keyboard: ← / → preview, Escape closes the open world. Tab + Enter still uses native links.
  document.addEventListener("keydown", (event) => {
    if (guide.open) return;
    const target = event.target;
    const editing = target instanceof HTMLElement && (
      target.matches("input, textarea, select, button") || target.isContentEditable
    );

    if (event.key === "Escape" && activeKey) {
      setActive("");
      return;
    }
    if (!canPreview() || event.altKey || event.metaKey || event.ctrlKey || editing) return;
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;

    const focusIsGallery = exhibition.contains(document.activeElement);
    if (!focusIsGallery && document.activeElement !== document.body) return;

    event.preventDefault();
    const current = worlds.findIndex((w) => w.dataset.world === activeKey);
    let next;
    if (event.key === "ArrowRight") next = current < 0 ? 0 : (current + 1) % worlds.length;
    else next = current < 0 ? worlds.length - 1 : (current - 1 + worlds.length) % worlds.length;

    const nextWorld = worlds[next];
    setActive(nextWorld.dataset.world, { force: true });
    if (focusIsGallery) nextWorld.focus({ preventScroll: true });
  });

  // If a media query flips (rotation / responsive preview), clean up preview-only state.
  function handleMediaChange() {
    window.clearTimeout(resetTimer);
    lastPointer = null;
    if (!canPreview()) {
      paintState("");
      clearParallax("");
    }
  }
  if (desktopQuery.addEventListener) {
    desktopQuery.addEventListener("change", handleMediaChange);
    hoverQuery.addEventListener("change", handleMediaChange);
  } else {
    desktopQuery.addListener(handleMediaChange);
    hoverQuery.addListener(handleMediaChange);
  }

  // Guide dialog -------------------------------------------------------------
  function openGuideDialog() {
    if (!guide || typeof guide.showModal !== "function") return;
    if (!guide.open) guide.showModal();
    document.documentElement.classList.add("dialog-open");
    window.setTimeout(() => closeGuide.focus({ preventScroll: true }), 40);
  }

  function closeGuideDialog() {
    if (guide && guide.open) guide.close();
  }

  if (guide && openGuide && closeGuide) {
    openGuide.addEventListener("click", openGuideDialog);
    closeGuide.addEventListener("click", closeGuideDialog);
    guide.addEventListener("click", (event) => {
      if (event.target === guide) closeGuideDialog();
    });
    guide.addEventListener("close", () => {
      document.documentElement.classList.remove("dialog-open");
      openGuide.focus({ preventScroll: true });
    });
    // Native dialog supports Escape; keep the class in sync for older engines.
    guide.addEventListener("cancel", () => {
      document.documentElement.classList.remove("dialog-open");
    });
  }

  // Make keyboard focus visible on the world that just received it, even when the
  // pointer had been resting on another panel.
  worlds.forEach((world) => {
    world.addEventListener("focusin", () => {
      if (!canPreview()) return;
      // Do not fight pointer-driven preview; focus is the stronger intent.
      setActive(world.dataset.world);
    });
  });

  // Reset any stale class that may arrive from a restored page (bfcache).
  window.addEventListener("pageshow", () => {
    window.clearTimeout(resetTimer);
    paintState("");
  });

  paintState("");
})();
