import type { Resident } from "../resident-types";
import { BALLROOM } from "./residents/ballroom";
import { BISTRO } from "./residents/bistro";
import { DINER } from "./residents/diner";
import { GARDEN } from "./residents/garden";
import { MANOR } from "./residents/manor";
import { STUDIO } from "./residents/studio";
import { VERANDA } from "./residents/veranda";
import { WAREHOUSE } from "./residents/warehouse";

/** Neighbors whose cafés come with the game (GDD §12), whoever is easiest to catch up with first. */
export const RESIDENTS: readonly Resident[] = [VERANDA, STUDIO, DINER, WAREHOUSE, BISTRO, GARDEN, MANOR, BALLROOM];

/** How many are in the city ahead of the player's level: each time one is caught up with, another moves in. */
export const RESIDENTS_AHEAD = 2;

/** How many of them stand in the city at a time; the others are only in the list of neighbors. */
export const RESIDENTS_IN_CITY = 3;
