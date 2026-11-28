// biome-ignore-all lint/style/useNamingConvention: PostHog's browser configuration uses snake case.
import posthog from "posthog-js";

// biome-ignore lint/security/noSecrets: This is the main site's public PostHog project identifier.
const projectToken = "phc_ufKQAPQ2uWNyoQTGC3C3VkDs5TkuKQkaxVf4wPcFwky2";

const initAnalytics = (app: string, environment: string) => {
  posthog.init(projectToken, {
    api_host: "https://us.i.posthog.com",
    autocapture: false,
    capture_dead_clicks: false,
    capture_exceptions: false,
    capture_heatmaps: false,
    capture_pageleave: false,
    capture_pageview: false,
    capture_performance: false,
    cookieless_mode: "always",
    defaults: "2026-05-30",
    disable_session_recording: true,
    disable_surveys: true,
    person_profiles: "never",
    ui_host: "https://us.posthog.com",
  });
  posthog.register({
    app,
    environment,
  });
  posthog.capture("$pageview");
};

export { initAnalytics };
