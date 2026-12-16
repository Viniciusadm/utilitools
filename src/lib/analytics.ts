import { getSiteUrl } from "@/lib/site";

const MEASUREMENT_ID = "G-9KT7D13BZ7";

export function analyticsScript() {
  const hostname = new URL(getSiteUrl()).hostname;
  return [
    `if(location.hostname===${JSON.stringify(hostname)}){`,
    `if(/[?&]pagespeed\\b/.test(location.search))window['ga-disable-${MEASUREMENT_ID}']=true;`,
    "window.dataLayer=window.dataLayer||[];",
    "function gtag(){dataLayer.push(arguments)}",
    "gtag('js',new Date());",
    `gtag('config','${MEASUREMENT_ID}',{allow_google_signals:false,allow_ad_personalization_signals:false});`,
    "addEventListener('load',()=>setTimeout(()=>{",
    "const s=document.createElement('script');s.async=true;",
    `s.src='https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}';`,
    "document.head.appendChild(s)},2000))}",
  ].join("");
}
