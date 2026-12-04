import {continueRender, delayRender, staticFile} from 'remotion';

const FACES: Array<[string, string, string]> = [
  ['Poppins', 'poppins-latin-500-normal.woff2', '500'],
  ['Poppins', 'poppins-latin-600-normal.woff2', '600'],
  ['Poppins', 'poppins-latin-700-normal.woff2', '700'],
  ['Poppins', 'poppins-latin-800-normal.woff2', '800'],
  ['Poppins', 'poppins-latin-900-normal.woff2', '900'],
  ['Noto Sans Telugu', 'noto-sans-telugu-telugu-500-normal.woff2', '500'],
  ['Noto Sans Telugu', 'noto-sans-telugu-telugu-600-normal.woff2', '600'],
  ['Noto Sans Telugu', 'noto-sans-telugu-telugu-700-normal.woff2', '700'],
  ['Noto Sans Telugu', 'noto-sans-telugu-telugu-800-normal.woff2', '800'],
  ['Noto Sans Telugu', 'noto-sans-telugu-telugu-900-normal.woff2', '900'],
];

let loaded = false;

/** Load bundled font files and block rendering until they are ready. */
export const loadFonts = () => {
  if (loaded || typeof document === 'undefined') return;
  loaded = true;
  const handle = delayRender('Loading Poppins + Noto Sans Telugu');
  Promise.all(
    FACES.map(([family, file, weight]) => {
      const face = new FontFace(family, `url(${staticFile(`fonts/${file}`)})`, {
        weight,
        style: 'normal',
      });
      return face.load().then((f) => (document.fonts as unknown as {add: (f: FontFace) => void}).add(f));
    }),
  )
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
};
