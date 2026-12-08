import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { Boot, Interstitial, Toast } from "@/components/chrome";
import appCss from "../styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "SmartBuddy — Your Everyday Smart Tools" },
      {
        name: "description",
        content:
          "Free everyday tools for India: age, EMI, percentage, discount, GST, date difference and unit conversion. English and Hindi. Works offline.",
      },
      { name: "theme-color", content: "#5B35F5" },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "stylesheet", href: appCss },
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
        <PreviewHostBridge />
        <AuthProvider>
          <Boot />
          <Outlet />
          <Interstitial />
          <Toast />
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  ),
});
