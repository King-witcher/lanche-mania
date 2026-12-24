import type { Resident } from "../resident-types";
import { BALLROOM } from "./residents/ballroom";
import { BISTRO } from "./residents/bistro";
import { GARDEN } from "./residents/garden";

/** Neighbors whose cafés come with the game (GDD §12), whoever is easiest to catch up with first. */
export const RESIDENTS: readonly Resident[] = [BISTRO, GARDEN, BALLROOM];

/** How many of them stand in the city at a time; the others are only in the list of neighbors. */
export const RESIDENTS_IN_CITY = 3;
