import kakaki from "../../public/images/kakaki.jpg";
import kekeYard from "../../public/images/keke-yard.jpg";
import traderPhone from "../../public/images/trader-phone.jpg";

/**
 * Photographs on the site, supplied by Connectly and used with permission. They are small
 * originals (640px, 236px and 1080px wide), so each is shown no larger than its own size.
 * Replace with larger originals when available.
 */
export const PHOTOS = {
  kakaki: {
    src: kakaki,
    alt: "A kakaki player in a white robe and orange turban sounding the long ceremonial trumpet against the sky",
  },
  traderPhone: {
    src: traderPhone,
    alt: "A woman at her market stall smiling as she uses a smartphone",
  },
  kekeYard: {
    src: kekeYard,
    alt: "Rows of yellow keke tricycles at a dealer's yard, with three men talking in front",
    caption: "Keke tricycles at a dealer’s yard.",
  },
} as const;
