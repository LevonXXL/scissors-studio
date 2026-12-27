import { useMeta } from 'quasar';
import type { ComputedRef, MaybeRefOrGetter } from 'vue';
import { computed, toValue } from 'vue';
import { useRoute } from 'vue-router';
import { SITE_URL, publicAssetUrl } from '@/config/urls';

const BRAND = 'Scissors Studio';
const DEFAULT_DESCRIPTION = 'Scissors Studio — салоны красоты и команда профессиональных мастеров в Москве.';
const DEFAULT_IMAGE = '/img/home/hero.png';

export interface SeoOptions {
  title: MaybeRefOrGetter<string | null | undefined>;
  description?: MaybeRefOrGetter<string | null | undefined>;
  image?: MaybeRefOrGetter<string | null | undefined>;
  imageAlt?: MaybeRefOrGetter<string | null | undefined>;
  noindex?: boolean;
}

function plainText(value: string | null | undefined): string {
  return (value || '')
    .replace(/<\/(p|div|li|h[1-6])\s*>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function brandedTitle(value: string | null | undefined): string {
  let title = (value || '').trim();
  if (!title) return BRAND;
  const suffix = /\s*(?:-|–|—|\|)\s*Scissors Studio\s*$/i;
  title = title.replace(suffix, '').trim();
  return title ? `${title} — ${BRAND}` : BRAND;
}

function absoluteUrl(path: string): string {
  const origin = SITE_URL || 'https://studio.scissors.group';
  try {
    return new URL(path, `${origin.replace(/\/$/, '')}/`).href;
  } catch {
    return `${origin.replace(/\/$/, '')}/`;
  }
}

/** Apply consistent SSR and client-side SEO metadata to a public or private route. */
export function useSeoMeta(options: SeoOptions): ComputedRef<string> {
  const route = useRoute();
  const title = computed(() => brandedTitle(toValue(options.title)));
  const description = computed(() => {
    const value = plainText(toValue(options.description));
    return (value || DEFAULT_DESCRIPTION).slice(0, 300);
  });
  const image = computed(() => {
    const configured = toValue(options.image)?.trim();
    return absoluteUrl(configured ? publicAssetUrl(configured) : publicAssetUrl(DEFAULT_IMAGE));
  });
  const imageAlt = computed(() => plainText(toValue(options.imageAlt)) || title.value);
  const canonical = computed(() => absoluteUrl(route.path));

  useMeta(() => ({
    title: title.value,
    meta: {
      description: { name: 'description', content: description.value },
      ...(options.noindex ? { robots: { name: 'robots', content: 'noindex,follow' } } : {}),
      ogTitle: { property: 'og:title', content: title.value },
      ogDescription: { property: 'og:description', content: description.value },
      ogImage: { property: 'og:image', content: image.value },
      ogImageAlt: { property: 'og:image:alt', content: imageAlt.value },
      ogType: { property: 'og:type', content: 'website' },
      ogSiteName: { property: 'og:site_name', content: BRAND },
      ogLocale: { property: 'og:locale', content: 'ru_RU' },
      twitterCard: { name: 'twitter:card', content: 'summary_large_image' },
      twitterTitle: { name: 'twitter:title', content: title.value },
      twitterDescription: { name: 'twitter:description', content: description.value },
      twitterImage: { name: 'twitter:image', content: image.value },
    },
    link: {
      canonical: { rel: 'canonical', href: canonical.value },
    },
  }));
  return title;
}
