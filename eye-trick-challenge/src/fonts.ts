import {continueRender, delayRender, staticFile} from 'remotion';

const faces: Array<[string, number, string]> = [];
for (const weight of [500, 700, 800]) {
  faces.push([`fonts/anek-telugu-latin-${weight}-normal.woff2`, weight, 'U+0000-00FF, U+2013-2014, U+2018-201D']);
  faces.push([`fonts/anek-telugu-telugu-${weight}-normal.woff2`, weight, 'U+0951-0952, U+0964-0965, U+0C00-0C7F, U+1CDA, U+200C-200D, U+25CC']);
}

let loaded = false;
export const loadFonts = () => {
  if (loaded) return;
  loaded = true;
  const handle = delayRender('Loading Anek Telugu');
  Promise.all(
    faces.map(([file, weight, range]) => {
      const face = new FontFace('Anek Telugu', `url(${staticFile(file)}) format('woff2')`, {
        weight: String(weight),
        unicodeRange: range,
      });
      return face.load().then((f) => document.fonts.add(f));
    }),
  )
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error(err);
      continueRender(handle);
    });
};
