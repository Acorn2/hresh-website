// Isolate the pure JS decoder in a short-lived worker. No remote conversion or WASM required.

self.onmessage = async ({ data: { file, decoderUrl } }) => {
  try {
    // Keep the generated decoder intact. Rebundling its runtime breaks initialisation.
    importScripts(decoderUrl);
    const libheif = self.libheif();
    const decoder = new libheif.HeifDecoder();
    const images = decoder.decode(new Uint8Array(await file.arrayBuffer()));
    const image = images.find(item => item.is_primary()) || images[0];
    const width = image.get_width();
    const height = image.get_height();
    if (!width || !height || width * height > 50000000) throw new Error();
    const pixels = new ImageData(width, height);
    const frame = await new Promise(resolve => image.display(pixels, resolve));
    if (!frame) throw new Error();
    self.postMessage(pixels, [pixels.data.buffer]);
  } catch {
    self.postMessage(null);
  }
};
