import type { ChannelTag } from "./channelTypes";

export function TagFilter({
  tags,
  selected,
  onSelect,
  onClear,
}: {
  tags: ChannelTag[];
  selected: string;
  onSelect: (tag: string) => void;
  onClear: () => void;
}) {
  if (tags.length === 0) return null;

  return (
    <section class="channel-tags" aria-labelledby="channel-tags-heading">
      <div class="channel-tags__head">
        <h2 id="channel-tags-heading">细分方向</h2>
        {selected ? (
          <button class="channel-tags__clear" type="button" onClick={onClear}>
            清除筛选
          </button>
        ) : null}
      </div>
      <div
        class="channel-tags__rail"
        role="group"
        aria-label="按细分方向筛选文章"
      >
        {tags.map((tag) => (
          <button
            class="channel-tag"
            type="button"
            key={tag.label}
            data-channel-tag={tag.label}
            id={tag.label}
            aria-pressed={selected === tag.label}
            onClick={() => onSelect(tag.label)}
          >
            <span>{tag.label}</span>
            <span class="channel-tag__count">{tag.count}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
