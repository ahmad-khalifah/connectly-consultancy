/**
 * Licensed photographs from Wikimedia Commons. Each is CC BY-SA 4.0: the credit, a link to the
 * file page and a link to the licence appear in the site footer. Images are served by Commons
 * (Special:FilePath returns a scaled copy). Replace with Connectly's own photographs when available.
 */
const FILEPATH = "https://commons.wikimedia.org/wiki/Special:FilePath/";
const LICENCE = { name: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/" };

export const PHOTOS = {
  sabonGari: {
    src: `${FILEPATH}Sabon_Gari_Market_Kano.jpg?width=2400`,
    alt: "Sabon Gari Market in Kano, Nigeria",
    caption: "Sabon Gari Market, Kano.",
    author: "Gwanki",
    page: "https://commons.wikimedia.org/wiki/File:Sabon_Gari_Market_Kano.jpg",
    licence: LICENCE,
  },
  kekeMinna: {
    src: `${FILEPATH}Tricycles_DJI_0979.jpg?width=1600`,
    alt: "Keke tricycles used for local transport in Minna, Niger State, seen from above",
    caption: "Keke tricycles in Minna, Niger State.",
    author: "Aliyu Goro",
    page: "https://commons.wikimedia.org/wiki/File:Tricycles_DJI_0979.jpg",
    licence: LICENCE,
  },
  dawanau: {
    src: `${FILEPATH}Kano_Grains_Market_(Dawanau_Market).jpg?width=1600`,
    alt: "Dawanau grains market in Kano, one of the largest grain markets in West Africa",
    caption: "Dawanau grains market, Kano.",
    author: "Stefcray",
    page: "https://commons.wikimedia.org/wiki/File:Kano_Grains_Market_(Dawanau_Market).jpg",
    licence: LICENCE,
  },
} as const;

export type PhotoKey = keyof typeof PHOTOS;
