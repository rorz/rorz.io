import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { type Connect, defineConfig } from "vite";
// Bundle the workspace's JSX when Vite loads this Node-side configuration.
import { Almanac } from "../../packages/almanac/src/almanac.tsx";
import { ReleaseShelf } from "./src/almanac/releases.tsx";

// Mirror the public almanac shortcut and Workers Assets' canonical instrument URL.
const redirects = new Map([
  [
    "/almanac",
    "/",
  ],
  [
    "/almanac/",
    "/",
  ],
  [
    "/stretch/",
    "/stretch",
  ],
]);
const canonicalRoute: Connect.NextHandleFunction = (request, response, next) => {
  const url = new URL(request.url ?? "/", "http://localhost");
  const destination = redirects.get(url.pathname);
  if (destination === undefined) {
    next();
    return;
  }
  response.writeHead(302, {
    location: destination + url.search,
  });
  response.end();
};

export default defineConfig({
  appType: "mpa",
  build: {
    license: {
      fileName: "licenses/dependencies.md",
    },
    rolldownOptions: {
      input: [
        "index.html",
        "stretch.html",
      ],
    },
  },
  plugins: [
    {
      configurePreviewServer: (server) => {
        server.middlewares.use(canonicalRoute);
      },
      configureServer: (server) => {
        server.middlewares.use(canonicalRoute);
      },
      name: "music-entry",
      transformIndexHtml: (html) =>
        html.replace("<!-- almanac -->", () =>
          renderToStaticMarkup(
            createElement(
              Almanac,
              {
                current: "music.rorz.io",
                pageIcons: {
                  "/stretch": createElement("img", {
                    alt: "",
                    className: "size-6 shrink-0",
                    height: 24,
                    src: "/paulstretch-icon.png",
                    width: 24,
                  }),
                },
              },
              createElement(ReleaseShelf),
            ),
          ),
        ),
    },
    react(),
    tailwindcss(),
  ],
});
