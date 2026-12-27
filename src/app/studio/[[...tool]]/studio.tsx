"use client";

import { NextStudio } from "next-sanity/studio";
import config from "../../../../sanity.config";

/** The editor only runs in the browser, so its settings must not load on the server. */
export function Studio() {
  return <NextStudio config={config} />;
}
