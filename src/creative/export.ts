export type ImageType = "svg" | "png" | "webp";
const allowed = new Set(
  "svg title g defs circle ellipse rect path line polyline polygon text tspan pattern linearGradient radialGradient stop clipPath image".split(
    " ",
  ),
);
/** Serialize the portable SVG subset. Require embedded raster assets so exports never fetch URLs. */
export async function serializeFrame(svg: SVGSVGElement) {
  await document.fonts.ready;
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.removeAttribute("style");
  for (const el of [copy, ...copy.querySelectorAll("*")]) {
    if (!allowed.has(el.localName) || el.namespaceURI !== svg.namespaceURI)
      throw Error("Unsupported SVG node: " + el.localName);
    for (const attr of [...el.attributes]) {
      const v = attr.value.trim();
      if (
        /^on/i.test(attr.name) ||
        /^(style|filter|mask|class|xml:base)$/i.test(attr.name) ||
        /var\(|url\s*\((?!#[\w-]+\))|\\/i.test(v)
      )
        throw Error("Unsupported SVG attribute: " + attr.name);
      if (
        attr.localName === "href" &&
        (el.localName !== "image" ||
          !/^data:image\/(png|webp|jpeg);base64,[a-z0-9+/=]+$/i.test(v))
      )
        throw Error("Embed local PNG, JPEG or WebP assets before export");
    }
  }
  return new XMLSerializer().serializeToString(copy);
}
export async function ExportFrame(svg: SVGSVGElement, type: ImageType = "png") {
  const source = await serializeFrame(svg);
  const blob = new Blob([source], { type: "image/svg+xml" });
  if (type === "svg") return blob;
  const canvas = document.createElement("canvas");
  const w = svg.width.baseVal.value,
    h = svg.height.baseVal.value;
  if (!(w > 0 && h > 0 && w <= 4096 && h <= 4096))
    throw RangeError("Unsupported export dimensions");
  canvas.width = w;
  canvas.height = h;
  const url = URL.createObjectURL(blob);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const ctx = canvas.getContext("2d");
    if (!ctx) throw Error("Canvas unavailable");
    ctx.drawImage(image, 0, 0, w, h);
    const mime = "image/" + type;
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (b) =>
          b?.type === mime
            ? resolve(b)
            : reject(Error("Encoder unavailable: " + type)),
        mime,
        0.95,
      ),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}
