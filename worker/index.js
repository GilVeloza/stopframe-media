// The site's Worker (Gil, 10/12/2026). It serves the built Astro site from dist/ and sends
// www.stopframe.media to stopframe.media, so search engines see one address.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname.startsWith('www.')) {
      url.hostname = url.hostname.slice(4);
      return Response.redirect(url.toString(), 301);
    }
    return env.ASSETS.fetch(request);
  },
};
