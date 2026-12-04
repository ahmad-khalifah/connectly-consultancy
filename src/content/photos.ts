import kakaki from "../../public/images/kakaki.jpg";
import kekeYard from "../../public/images/keke-yard.jpg";

/**
 * Photographs on the site, supplied by Connectly and used with permission. The kakaki player
 * and the keke yard sit faded behind text.
 */
export const PHOTOS = {
  kakaki: {
    src: kakaki,
    alt: "A kakaki player in a white robe and orange turban sounding the long ceremonial trumpet against the sky",
  },
  kekeYard: {
    src: kekeYard,
    alt: "Rows of yellow keke tricycles at a dealer's yard, with three men talking in front",
    caption: "Keke tricycles at a dealer’s yard.",
  },
} as const;
