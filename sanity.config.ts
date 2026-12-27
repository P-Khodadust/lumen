import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemas } from "./src/sanity/schemas";

/** The editor at /studio. */
export default defineConfig({
  title: "Lumen",
  basePath: "/studio",
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "",
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production",
  plugins: [structureTool()],
  schema: { types: schemas },
  document: { singletons: ["home"] },
});
