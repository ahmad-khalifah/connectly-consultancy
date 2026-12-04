import kakaki from "../../public/images/kakaki.jpg";
import kekeYard from "../../public/images/keke-yard.jpg";
import farmer from "../../public/images/farmer-call.jpg";

/**
 * Photographs on the site, supplied by Connectly and used with permission. The kakaki player
 * and the keke yard sit faded behind text; the farmer on her phone is shown with feathered edges
 * so she melts into the page rather than sitting in a box.
 */
export const PHOTOS = {
  kakaki: {
    src: kakaki,
    alt: "A kakaki player in a white robe and orange turban sounding the long ceremonial trumpet against the sky",
  },
  farmer: {
    src: farmer,
    alt: "A woman in a yellow T-shirt smiling on a phone call as she carries a basket of fresh greens through a farm",
  },
  kekeYard: {
    src: kekeYard,
    alt: "Rows of yellow keke tricycles at a dealer's yard, with three men talking in front",
    caption: "Keke tricycles at a dealer’s yard.",
  },
} as const;
