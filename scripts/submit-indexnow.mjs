// Submit Scale Flow URLs to IndexNow (Bing, Yandex, Naver, Seznam)
const KEY = "8f4c2a9e1b7d40f3a6c5e8b2d9104f7a";
const HOST = "www.joinscaleflow.in";

const URLS = [
  `https://${HOST}/`,
  `https://${HOST}/build-your-website`,
  `https://${HOST}/work`,
  `https://${HOST}/blog`,
  `https://${HOST}/about`,
  `https://${HOST}/contact`,
  `https://${HOST}/videos`,
  `https://${HOST}/blog/website-development-cost-in-india-2026-transparent-guide`,
  `https://${HOST}/blog/why-custom-react-websites-outperform-templates-for-startups`,
  `https://${HOST}/blog/3d-interactive-websites-webgl-spline-conversion-guide`,
  `https://${HOST}/blog/ecommerce-website-checklist-india-upi-speed-conversion`,
  `https://${HOST}/blog/best-web-design-agency-delhi-connaught-place-how-to-choose`,
];

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host: HOST,
    key: KEY,
    keyLocation: `https://${HOST}/${KEY}.txt`,
    urlList: URLS,
  }),
});

console.log(`IndexNow status: ${res.status} ${res.statusText}`);
const text = await res.text();
if (text) console.log("Response:", text);
