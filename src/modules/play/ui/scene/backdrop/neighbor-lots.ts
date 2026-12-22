import { CITY_LOTS } from "@/modules/catalog";
import { SIDEWALK, shrink, type City } from "./city-plan";
import { lotBuildings, type Prop } from "./city-props";

/** Around the middle of a small room: what is near here is near the player. */
const HEART = { x: 6, y: 6 };

/**
 * Where neighbors' cafés may stand, closest first: the buildings across the
 * street whose fronts look at the player's café. A lot nobody took keeps its
 * ordinary building.
 */
export function neighborLots(city: City): Prop[] {
  return city.blocks
    .filter(({ kind }) => kind === "neighbors")
    .flatMap(({ area }) => lotBuildings(shrink(area, SIDEWALK)).filter((b) => (area.x.to < 0 ? !b.mirrored : b.mirrored)))
    .sort((a, b) => distanceToHeart(a) - distanceToHeart(b))
    .slice(0, CITY_LOTS);
}

const distanceToHeart = ({ x, y }: Prop) => Math.hypot(x - HEART.x, y - HEART.y);
