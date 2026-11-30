import { h, hydrate, render } from "preact";
import { ChannelView } from "../channel/ChannelView";
import {
  normalizeSlug,
  parseState,
  stateSearch,
  tabForValue,
} from "../channel/channelState";
import type { ChannelData, ChannelState } from "../channel/channelTypes";

document.addEventListener("nav", () => {
  const root = document.querySelector<HTMLElement>(
    "[data-observation-channel]",
  );
  if (!root) return;
  const data: ChannelData = JSON.parse(root.dataset.observationChannel!);
  const view = (state: ChannelState) =>
    h(ChannelView, { data, state, navigate });
  function navigate(next: ChannelState) {
    const query = stateSearch(next, data.tabs);
    history.pushState({}, "", location.pathname + (query ? "?" + query : ""));
    render(view(next), root!);
  }
  function sync() {
    render(view(parseState(data.tabs)), root!);
  }
  function onClick(event: MouseEvent) {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const link = (event.target as Element).closest<HTMLAnchorElement>(
      "[data-channel-category]",
    );
    if (!link) return;
    const path = normalizeSlug(location.pathname);
    if (data.tabs.slice(1).some((tab) => tab.slug === path)) return;
    const tab = tabForValue(link.pathname, data.tabs);
    if (!tab) return;
    event.preventDefault();
    event.stopPropagation();
    navigate({ category: tab.slug, tag: "", page: 1 });
  }
  const pathTab = tabForValue(location.pathname, data.tabs) ?? data.tabs[0];
  hydrate(view({ category: pathTab.slug, tag: "", page: 1 }), root);
  sync();
  root.addEventListener("click", onClick);
  window.addEventListener("hashchange", sync);
  window.addCleanup(() => {
    root.removeEventListener("click", onClick);
    window.removeEventListener("hashchange", sync);
    render(null, root);
  });
});
