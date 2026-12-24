// Rasterise the game's existing 27 mark at build time with a safe mask margin.
import { deflateSync, crc32 } from "node:zlib";
import { writeFileSync } from "node:fs";
function word(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}
function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([word(data.length), body, word(crc32(body))]);
}
function icon(size) {
  const shapes = [
    [
      [12, 14],
      [33, 14],
      [31, 33],
      [18, 39],
      [17, 43],
      [29, 43],
      [28, 51],
      [6, 51],
      [9, 34],
      [22, 28],
      [23, 22],
      [11, 22],
    ],
    [
      [36, 14],
      [59, 14],
      [58, 21],
      [42, 51],
      [32, 51],
      [48, 22],
      [35, 22],
    ],
  ];
  const stride = 1 + size * 3;
  const pixels = Buffer.alloc(stride * size);
  for (let row = 0; row < size; row++) {
    const y = ((row + 0.5 - size / 2) * 84) / size + 32;
    const crossings = [];
    for (const shape of shapes) {
      let [a, b] = shape.at(-1);
      for (const [x, h] of shape) {
        if (h > y !== b > y) crossings.push(a + ((x - a) * (y - b)) / (h - b));
        a = x;
        b = h;
      }
    }
    for (let col = 0; col < size; col++) {
      const x = ((col + 0.5 - size / 2) * 84) / size + 32;
      pixels.writeUIntBE(
        crossings.filter((v) => v > x).length % 2 ? 0xc0fc35 : 0x091419,
        row * stride + 1 + 3 * col,
        3,
      );
    }
  }
  return Buffer.concat([
    Buffer.from("89504e470d0a1a0a", "hex"),
    chunk(
      "IHDR",
      Buffer.concat([word(size), word(size), Buffer.from([8, 2, 0, 0, 0])]),
    ),
    chunk("IDAT", deflateSync(pixels)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
export function installAssets(out) {
  for (const size of [180, 192, 512])
    writeFileSync(out + "/fps-" + size + ".png", icon(size));
  writeFileSync(
    out + "/fps.webmanifest",
    JSON.stringify({
      id: "/play",
      name: "Football Player Simulator 27 · Test",
      short_name: "FPS27 Test",
      start_url: "/play",
      scope: "/play",
      display: "standalone",
      background_color: "#091419",
      theme_color: "#091419",
      icons: [192, 512].map((size) => ({
        src: "/fps-" + size + ".png",
        sizes: size + "x" + size,
        type: "image/png",
        purpose: "any maskable",
      })),
    }),
  );
  return '<link rel="manifest" href="/fps.webmanifest" crossorigin="use-credentials"><link rel="apple-touch-icon" href="/fps-180.png"><meta name="theme-color" content="#091419"><meta name="apple-mobile-web-app-title" content="FPS27 Test"><meta name="apple-mobile-web-app-capable" content="yes">';
}
