export type Link = { label: string; href: string };

export type ChannelArticle = {
  slug?: string;
  title: string;
  href: string;
  summary: string;
  date: string;
  category: string;
  subcategory?: string;
  tags: string[];
};

export type ChannelTab = Link & {
  slug: string;
  count: number;
};

export type ChannelTag = {
  label: string;
  count: number;
};

export type ChannelState = {
  category: string;
  tag: string;
  page: number;
};

export type ChannelData = {
  title: string;
  tabs: ChannelTab[];
  series: Link;
  articles: ChannelArticle[];
};
