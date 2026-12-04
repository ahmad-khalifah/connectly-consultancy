import kakaki from "../../public/images/kakaki.jpg";
import kekeYard from "../../public/images/keke-yard.jpg";
import trader from "../../public/images/trader-cutout.png";

/**
 * Photographs on the site, supplied by Connectly and used with permission. The kakaki player
 * and the keke yard sit faded behind text; the trader is cut out from her background
 * (transparent PNG) and shown small, since the original is only 236px.
 */
export const PHOTOS = {
  kakaki: {
    src: kakaki,
    alt: "A kakaki player in a white robe and orange turban sounding the long ceremonial trumpet against the sky",
  },
  trader: {
    src: trader,
    alt: "A woman in a headscarf smiling as she uses a smartphone",
  },
  kekeYard: {
    src: kekeYard,
    alt: "Rows of yellow keke tricycles at a dealer's yard, with three men talking in front",
    caption: "Keke tricycles at a dealer’s yard.",
  },
} as const;
