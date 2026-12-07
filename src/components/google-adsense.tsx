const CLIENT_ID = "ca-pub-9743880137451840";

// Consent Mode's default (denied, or whatever the visitor already chose) is
// set by the inline script in the root layout, before this loads — that's
// what actually gates ad personalization, not this tag. This script itself
// always stays loaded, unmodified, since Google's site-verification crawler
// checks for its literal presence.
export function GoogleAdsense() {
  return (
    <script
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENT_ID}`}
      crossOrigin="anonymous"
    />
  );
}
