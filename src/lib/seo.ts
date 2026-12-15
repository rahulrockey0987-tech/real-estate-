export interface PageSeoMeta {
  title: string;
  description: string;
  path: string;
}

function setMetaTag(attr: 'name' | 'property', key: string, value: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', value);
}

export function applyPageSeo(meta: PageSeoMeta, brandName: string) {
  const fullTitle = meta.title.includes(brandName)
    ? meta.title
    : `${meta.title} | ${brandName}`;

  document.title = fullTitle;
  setMetaTag('name', 'description', meta.description);
  setMetaTag('property', 'og:title', fullTitle);
  setMetaTag('property', 'og:description', meta.description);
  setMetaTag('property', 'og:site_name', brandName);
  setMetaTag('name', 'twitter:title', fullTitle);
  setMetaTag('name', 'twitter:description', meta.description);

  const canonicalHref = `${window.location.origin}${meta.path}`;
  setMetaTag('property', 'og:url', canonicalHref);

  let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  link.href = canonicalHref;
}
