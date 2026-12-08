# Asset Gathering Reference

Load this reference as needed. Do not execute every step in order by default. Decide which assets are needed from the current task goal, and gather only the necessary assets.

**Efficiency principle**: minimize tool calls. Use one `web_browser` call to extract branding, copy, and candidate media URLs, then register only the assets needed in the ChatCut cloud project.

---

## URL gathering with `web_browser`

**Tool**: `web_browser` (hosted cloud MCP tool)

Extract branding information and image lists in one call. Do not split this into multiple calls:

```ts
web_browser({
  url: "<url>",
  formats: ["branding", "images"],
  query:
    "Extract: product name, slogan, core features (each with title and one-line description), CTA text, target audience",
});
```

Returned data:

| Field                   | Content                                             | Typical use                          |
| ----------------------- | --------------------------------------------------- | ------------------------------------ |
| `branding.colors`       | Brand colors: primary, secondary, accent hex values | MG colors / Seedance style words     |
| `branding.uiComponents` | Gradients / button styles                           | MG background / button recreation    |
| `branding.typography`   | Fonts                                               | MG text                              |
| `branding.spacing`      | Border radius / spacing                             | MG card style                        |
| `branding.logo`         | Logo URL or data URI                                | Opening/ending; never redraw with AI |
| `images`                | Image URL list                                      | Visual assets                        |
| `data.json`             | Product name / slogan / selling points / CTA        | Copy planning                        |

### Fallback

If `web_browser` returns empty data, times out, or hits 403, retry once with `waitFor: 5000, timeout: 60000` or `country: "US"`. If it still fails, ask the user for product details and upload the logo/screenshots into the ChatCut project via `asset-import`.

---

## Brand -> Design Style

Whatever the source (scraped page or user-provided materials), the brand becomes this project's Design Style before any generation starts. Save it once with `manage_design_style` `action: "create"`; read it back and explicitly apply it to Web MG code and video prompts.

| Brand source                       | designSpec field                                                                                                                                                                     |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `branding.colors`                  | `colors[]` - `role` says what the color is for (`primary`, `background`, `CTA button`), `value` is the hex                                                                           |
| `branding.typography.fontFamilies` | `fonts[]` - `role` `heading` / `body`, `family` is the CSS family                                                                                                                    |
| extracted or user-provided logo    | `logos[]` - the resolved logo URL, `role` `primary` / `wordmark` / `icon`                                                                                                            |
| product tone in one line           | `styleGuide` - one plain string, abstract tone only ("Modern, technical, confident."). Not an object, and never layouts, radii, fonts, or colors already carried by the fields above |

Border radius, spacing, and button styles have no designSpec field. Keep them for the MG brief's brand notes; do not stuff them into `styleGuide`.

Save what was actually extracted. Do not invent a color or a font to fill a role, and do not fold catalog-preset aesthetics into the brand.

**When the brand cannot be obtained** - no URL, extraction failed, and the user has no materials - say so, then fall back to the normal style alignment in `create-motion-graphics` (catalog presets). Do not silently substitute a preset for a brand the user expected you to use.

---

## Logo extraction

`branding.logo` can appear in three forms:

- **HTTP(S) URL**: verify it is a real product logo (prefer PNG/SVG/WebP) and have the user upload or import it into the project library so it has a real project `assetId`.
- **data URI** (`data:image/svg+xml;...`): never echo or copy raw data URI strings into chat text or MG code. Ask the user to upload the original PNG/SVG logo file into the project via `asset-import`.
- **Empty value**: inspect `images` for candidate logo URLs; if still missing, ask the user to upload the logo.

**The logo must be registered as a real project asset and used in the video (such as opening or ending). Never simulate it by drawing text in MG code; that is AI redrawing.**

---

## Selecting and registering visual assets in the cloud project

Choose images with the video concept in mind: which image serves which beat? Product UI screenshots, feature demo images, and template previews are valuable; tiny icons, duplicates, and decorative clutter are unnecessary.

Qianwen Assistant runs in a cloud-only environment without local shell downloads or local file uploads:

1. Check `browse_assets` first to see whether the user has already uploaded the logo, screenshots, or demo clips into the ChatCut project.
2. When additional brand files or screenshots are needed in the project library, follow `asset-import`: call `import_media({ action: "create_session" })` and present the returned `userUploadFallback.url` (or clean `editorUrl` from `get_editor_url`) so the user can upload the selected files directly into the cloud project in their browser.
3. After the user finishes uploading, call `browse_assets` to confirm every required asset is registered and ready before asking the user to approve the product info and asset selection.
