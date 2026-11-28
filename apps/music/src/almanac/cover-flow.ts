const enhance = (shelf: HTMLElement) => {
  const strip = shelf.querySelector("ol");
  const controls = shelf.querySelector<HTMLElement>("[data-release-controls]");
  const caption = controls?.querySelector<HTMLAnchorElement>("[data-release-link]");
  const title = caption?.querySelector("span");
  const date = controls?.querySelector("time");
  const previous = controls?.querySelector<HTMLButtonElement>('button[data-step="-1"]');
  const next = controls?.querySelector<HTMLButtonElement>('button[data-step="1"]');
  if (!(strip && controls && caption && title && date && previous && next)) {
    return;
  }

  const records = Array.from(strip.querySelectorAll("li")).flatMap((item) => {
    const link = item.querySelector("a");
    const name = link?.textContent.trim();
    const released = item.querySelector("time");
    return link && name && released
      ? [
          {
            item,
            link,
            name,
            released,
          },
        ]
      : [];
  });
  const first = records[0];
  if (!first || records.length < 2) {
    return;
  }
  const last = records.length - 1;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let selected = -1;
  let destination: number | undefined;

  const updateSelection = (index: number) => {
    const record = records[index];
    if (!record || index === selected) {
      return;
    }
    selected = index;
    title.textContent = record.name;
    caption.href = record.link.href;
    caption.setAttribute("aria-label", `Listen to ${record.name} on Bandcamp`);
    date.dateTime = record.released.dateTime;
    date.textContent = record.released.textContent;
    previous.disabled = index === 0;
    next.disabled = index === last;
    for (const { link, name } of records) {
      if (link === record.link) {
        link.removeAttribute("role");
        link.setAttribute("aria-current", "true");
        link.setAttribute("aria-label", `Listen to ${name} on Bandcamp`);
        link.tabIndex = 0;
      } else {
        link.setAttribute("role", "button");
        link.removeAttribute("aria-current");
        link.setAttribute("aria-label", `Select ${name}`);
        link.tabIndex = -1;
      }
    }
  };

  // Scroll snapping owns the gesture. Only the perspective follows the scroll position.
  const center = (item: HTMLElement) =>
    item.offsetLeft + (item.offsetWidth - strip.clientWidth) / 2;
  const paint = () => {
    const width = first.item.offsetWidth;
    if (!width) {
      return;
    }
    const position = Math.max(0, Math.min(last, (strip.scrollLeft - center(first.item)) / width));
    for (const [index, { item, link }] of records.entries()) {
      const distance = index - position;
      const tilt = Math.max(-1, Math.min(1, distance));
      const amount = Math.abs(tilt);
      item.style.zIndex = String(records.length - Math.round(Math.abs(distance)));
      link.style.transform = `perspective(26rem) rotateY(${-52 * tilt}deg) scale(${1 - 0.16 * amount})`;
      link.style.filter = `brightness(${1 - 0.35 * amount}) saturate(${1 - 0.55 * amount})`;
    }
    updateSelection(Math.round(position));
    if (destination !== undefined && Math.abs(position - destination) * width < 1) {
      destination = undefined;
    }
  };
  const move = (requested: number, focus = false, instant = false) => {
    const index = Math.max(0, Math.min(last, requested));
    const record = records[index];
    if (!record) {
      return;
    }
    destination = index;
    strip.scrollTo({
      behavior: instant || reduced.matches ? "instant" : "smooth",
      left: center(record.item),
    });
    if (focus) {
      record.link.focus({
        preventScroll: true,
      });
    }
    paint();
  };
  previous.addEventListener("click", () => move((destination ?? selected) - 1));
  next.addEventListener("click", () => move((destination ?? selected) + 1));
  strip.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    const at = destination ?? selected;
    const keys: Record<string, number> = {
      ArrowLeft: at - 1,
      ArrowRight: at + 1,
      End: last,
      Home: 0,
    };
    const requested = keys[event.key];
    if (requested !== undefined) {
      event.preventDefault();
      move(requested, true);
    } else if (
      event.key === " " &&
      event.target instanceof HTMLAnchorElement &&
      event.target.getAttribute("role") === "button"
    ) {
      event.preventDefault();
      event.target.click();
    }
  });
  strip.addEventListener("click", (event) => {
    if (
      !(event.target instanceof Element) ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    ) {
      return;
    }
    const target = event.target.closest("a");
    const index = records.findIndex(({ link }) => link === target);
    if (index >= 0 && index !== selected) {
      event.preventDefault();
      move(index);
    }
  });
  const releaseScroll = () => {
    destination = undefined;
  };
  strip.addEventListener("pointerdown", releaseScroll);
  strip.addEventListener("wheel", releaseScroll, {
    passive: true,
  });
  strip.addEventListener("scroll", paint, {
    passive: true,
  });
  shelf.dataset.ready = "";
  controls.hidden = false;
  strip.setAttribute("aria-description", "Browse with the left and right arrow keys.");
  move(
    Math.max(
      0,
      records.findIndex(({ item }) => item.hasAttribute("data-featured")),
    ),
    false,
    true,
  );
  new ResizeObserver(paint).observe(strip);
};

for (const shelf of document.querySelectorAll<HTMLElement>("[data-release-shelf]")) {
  enhance(shelf);
}

import("../analytics.ts").catch(reportError);
