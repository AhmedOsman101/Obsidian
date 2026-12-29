import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitepress";
import { type UserConfig, withMermaid } from "vitepress-plugin-mermaid";
import { withSidebar } from "vitepress-sidebar";
import type { VitePressSidebarOptions } from "vitepress-sidebar/types";

// https://vitepress.dev/reference/site-config

const vitePressOptions: UserConfig = {
  title: "Othman Notes",
  description: "A Website for all of my notes and thoughts",
  srcDir: "src",
  srcExclude: ["**/draft*", "**/.obsidian/**", "**/templates/**"],
  lastUpdated: true,
  head: [["link", { rel: "icon", href: "/favicon.ico" }]],
  markdown: {
    theme: {
      dark: "github-dark",
      light: "catppuccin-latte",
    },
    breaks: true,
    image: {
      lazyLoad: true,
    },
    linkify: true,
    toc: {
      level: [2, 4],
    },
    math: true,
    config(md) {
      // markdown-it-mathjax3 wraps each formula in a <span> with an inline
      // <style> tag. Vue's template compiler rejects <style> inside a
      // template, so VitePress dev mode fails on every page with inline
      // math. Strip the tag; the stylesheet is hoisted to theme/mathjax.css.
      const rules = md.renderer.rules as Record<string, any>;
      for (const name of ["math_inline", "math_block"]) {
        const original = rules[name];
        if (!original) continue;
        rules[name] = (tokens: any, idx: any, options: any, env: any, self: any) =>
          original(tokens, idx, options, env, self).replace(/<style>[\s\S]*?<\/style>/, "");
      }
    },
  },
  themeConfig: {
    logo: "/logo.svg",
    siteTitle: "Othman Notes",
    search: {
      provider: "local",
    },
    outline: false,
    footer: {
      copyright: `Copyright (c) 2024-${new Date().getFullYear()} <a href="https://github.com/AhmedOsman101">Ahmad Othman</a>`,
    },
    lastUpdated: {
      text: "Last updated",
      formatOptions: {
        dateStyle: "medium",
        timeStyle: "short",
      },
    },
    nav: [
      { text: "Home", link: "/" },
      { text: "College", link: "/College" },
      { text: "Courses", link: "/Courses" },
      { text: "General", link: "/General" },
      { text: "Programming", link: "/Programming" },
    ],

    socialLinks: [
      {
        icon: "github",
        link: "https://github.com/AhmedOsman101/Obsidian",
      },
      {
        icon: "linkedin",
        link: "https://www.linkedin.com/in/ahmad-ali-othman-5b503324a/",
      },
    ],
    editLink: {
      pattern: "https://github.com/AhmedOsman101/Obsidian/edit/main/src/:path",
      text: "Edit this page",
    },
    darkModeSwitchLabel: "Appearance",
    lightModeSwitchTitle: "Switch to light theme",
    darkModeSwitchTitle: "Switch to dark theme",
    sidebarMenuLabel: "Menu",
    returnToTopLabel: "Return to top",
    skipToContentLabel: "Skip to content",
    externalLinkIcon: true,
  },
  mermaid: {
    // refer https://mermaid.js.org/config/setup/modules/mermaidAPI.html#mermaidapi-configuration-defaults for options
    theme: "neutral",
    htmlLabels: false,
    flowchart: {
      useMaxWidth: true,
    },
  },
  mermaidPlugin: {
    // optionally set additional config for plugin itself with MermaidPluginConfig
  },
  vite: {
    // Alias for Markdown files to import shared visualizer components, e.g.
    // `import Stepper from '@viz/Stepper.vue'` — keeps the import
    // location-independent inside src/ so notes can be moved freely.
    resolve: {
      alias: {
        "@viz": fileURLToPath(
          new URL("./theme/components/viz", import.meta.url),
        ),
      },
    },
    // Vite 8 (rolldown) no longer pre-bundles this CJS dep by default, so
    // mermaid's deep import of 'fastdom/extensions/fastdom-promised.js'
    // reached the browser as raw CommonJS and threw
    // "doesn't provide an export named: 'default'".
    // Naming the CJS packages here forces Vite to optimize them so the
    // browser always gets real ESM. See commit 6944502 (rollup -> rolldown).
    optimizeDeps: {
      include: ["mermaid", "fastdom", "fastdom/extensions/fastdom-promised.js"],
    },
    build: {
      chunkSizeWarningLimit: 3072,
      rolldownOptions: { treeshake: true },
    },
    server: { host: true },
  },
};

const vitePressSidebarOptions: VitePressSidebarOptions = {
  documentRootPath: "/src",
  collapsed: true,
  capitalizeFirst: true,
  includeDotFiles: false,
  includeEmptyFolder: false,
  excludeByGlobPattern: ["*draft*"],
  hyphenToSpace: true,
  underscoreToSpace: true,
  includeRootIndexFile: false,
  includeFolderIndexFile: false,
  useTitleFromFileHeading: false,
  useTitleFromFrontmatter: true,
  useFolderLinkFromIndexFile: true,
  excludeFilesByFrontmatterFieldName: "ignore",
  frontmatterTitleFieldName: "title",
  useFolderTitleFromIndexFile: true,
  sortMenusOrderNumericallyFromTitle: true,
};

export default defineConfig(
  withSidebar(withMermaid(vitePressOptions), vitePressSidebarOptions),
);
