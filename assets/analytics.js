/* Cloudflare Web Analytics: cookieless, no cookies set, no consent banner needed.
   One place to change the token. Loaded by every page after site-nav.js. */
(function () {
  var s = document.createElement('script');
  s.type = 'module';
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.setAttribute('data-cf-beacon', '{"token": "72b8ea386ec24c4588dbf9b9178b4d80"}');
  document.head.appendChild(s);
})();
