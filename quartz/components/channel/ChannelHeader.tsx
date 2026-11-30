import type { Link } from "./channelTypes";

export function ChannelHeader({
  title,
  series,
}: {
  title: string;
  series: Link;
}) {
  return (
    <header class="channel-head">
      <div class="channel-head__inner">
        <p class="channel-head__eyebrow">研究频道</p>
        <h1 class="channel-head__title">{title}</h1>
        <a class="channel-series" id="section-related" href={series.href}>
          <span class="channel-series__label">精选系列</span>
          <span>{series.label}</span>
          <span class="channel-series__arrow" aria-hidden="true">
            →
          </span>
        </a>
      </div>
    </header>
  );
}
