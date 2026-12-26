import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import appCss from "../styles.css?url";

const APP_NAME = "London Horror v1.420";

/** Same public-host guard the share injector uses for og:image. No tag on loopback, IPs, or Vercel system hosts. */
function publicShareHost(raw: string | undefined) {
  const host = String(raw ?? "")
    .split(",")[0]
    .trim()
    .split(":")[0]
    .toLowerCase();
  if (!host || !/^[a-z0-9.-]+$/.test(host) || !host.includes(".")) return "";
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host)) return "";
  if (host === "vercel.app" || host.endsWith(".vercel.app") || host === "vercel.com" || host.endsWith(".vercel.com")) return "";
  return host;
}

const xBannerHost = publicShareHost(import.meta.env.VITE_PUBLIC_HOSTNAME);
const xBanner = xBannerHost ? `https://${xBannerHost}/x-banner.jpg` : "";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: APP_NAME },
      { name: "description", content: "A board game of Victorian cosmic dread. Spring, 1856." },
      { name: "theme-color", content: "#0c0a08" },
      ...(xBanner ? [{ property: "x:game:image", content: xBanner }] : []),
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "shortcut icon", href: "/favicon.ico" },
      { rel: "stylesheet", href: appCss },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700&family=EB+Garamond:ital,wght@0,500;0,600;1,500;1,600&display=swap",
      },
      { rel: "manifest", href: "/__grok/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/__grok/icon-180.png" },
    ],
  }),
  component: () => (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{var q=new URLSearchParams(location.search).get("seat")||"";var seat=/^[a-z0-9]{1,16}$/i.test(q)?q.toLowerCase():"";if(seat)document.documentElement.setAttribute("data-lh-seat",seat);if(localStorage.getItem("londonhorror.legacy.cleared")==="1")localStorage.removeItem("londonhorror.save.v1");else if(localStorage.getItem("londonhorror.save.v1"))document.documentElement.setAttribute("data-lh-retired","1");function solid(g){return g&&(g.screen==="play"||g.screen==="epilogue")&&g.sites&&Object.keys(g.sites).length;}function ok(g){return solid(g)&&g.version===1&&(g.displayVersion==="1."+"420"||g.displayVersion==="1."+"419"||g.displayVersion==="1."+"418"||g.displayVersion==="1."+"417"||g.displayVersion==="1."+"416"||g.displayVersion==="1."+"415"||g.displayVersion==="1."+"414"||g.displayVersion==="1."+"413"||g.displayVersion==="1."+"412"||g.displayVersion==="1."+"411"||g.displayVersion==="1."+"410"||g.displayVersion==="1."+"409"||g.displayVersion==="1.408"||g.displayVersion==="1.407"||g.displayVersion==="1.406"||g.displayVersion==="1."+"405"||g.displayVersion==="1."+"404"||g.displayVersion==="1."+"403"||g.displayVersion==="1."+"402"||g.displayVersion==="1."+"401"||g.displayVersion==="1."+"371"||g.displayVersion==="1."+"370"||g.displayVersion==="1."+"369"||g.displayVersion==="1."+"368"||g.displayVersion==="1."+"367"||g.displayVersion==="1."+"366"||g.displayVersion==="1."+"365"||g.displayVersion==="1."+"364"||g.displayVersion==="1."+"363"||g.displayVersion==="1."+"362"||g.displayVersion==="1."+"361"||g.displayVersion==="1."+"360"||g.displayVersion==="1."+"359"||g.displayVersion==="1."+"358"||g.displayVersion==="1."+"357"||g.displayVersion==="1."+"356"||g.displayVersion==="1."+"355"||g.displayVersion==="1."+"354"||g.displayVersion==="1."+"353"||g.displayVersion==="1."+"352"||g.displayVersion==="1."+"351"||g.displayVersion==="1."+"350"||g.displayVersion==="1."+"349"||g.displayVersion==="1."+"348"||g.displayVersion==="1."+"347"||g.displayVersion==="1."+"346"||g.displayVersion==="1."+"345"||g.displayVersion==="1."+"344"||g.displayVersion==="1."+"343"||g.displayVersion==="1."+"342"||g.displayVersion==="1."+"341"||g.displayVersion==="1."+"340"||g.displayVersion==="1."+"339"||g.displayVersion==="1."+"338"||g.displayVersion==="1."+"337"||g.displayVersion==="1."+"336"||g.displayVersion==="1."+"335"||g.displayVersion==="1."+"334"||g.displayVersion==="1."+"333"||g.displayVersion==="1."+"332"||g.displayVersion==="1."+"331"||g.displayVersion==="1."+"330"||g.displayVersion==="1."+"329"||g.displayVersion==="1."+"328"||g.displayVersion==="1."+"327"||g.displayVersion==="1."+"326")&&Array.isArray(g.players)&&g.players.length&&g.screen==="play"&&!g.result;}function mine(s){var stamp=s&&s.seat;if(seat)return stamp===seat||stamp==null||stamp==="";return stamp==null||stamp==="";}var key=seat?"londonhorror.seat.v1."+seat:"londonhorror.slots.v1";var raw=localStorage.getItem(key);if(raw){var parsed=JSON.parse(raw);var slots=parsed&&Array.isArray(parsed.slots)?parsed.slots:(parsed&&parsed.game?[parsed]:[]);var any=false;for(var i=0;i<3;i++){var s=slots[i];if(s&&mine(s)&&solid(s.game)){document.documentElement.setAttribute("data-lh-slot-"+i,"1");if(ok(s.game))any=true;}}if(any)document.documentElement.setAttribute("data-lh-save","1");}var dkey=seat?"londonhorror.draft.v1."+seat:"londonhorror.draft.v1";var draw=localStorage.getItem(dkey);if(draw){var dp=JSON.parse(draw);var ds=dp&&Array.isArray(dp.slots)?dp.slots:[];for(var j=0;j<3;j++){if(ds[j]&&mine(ds[j])&&ds[j].game&&ds[j].game.screen!=="play")document.documentElement.setAttribute("data-lh-draft-"+j,"1");}}}catch(e){}',
          }}
        />
        <PreviewHostBridge />
        <AuthProvider>
          <Outlet />
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  ),
});
