import { ORTHO_RING_COORDS } from './mapConfig'

/** Demo map polygons for static boundary pick targets. */
export const BOUNDARY_POLYGONS: Record<string, [number, number][]> = {
  'boundary-ortho': ORTHO_RING_COORDS,
  'boundary-site': [
    [-107.34, 39.555],
    [-107.318, 39.555],
    [-107.318, 39.564],
    [-107.34, 39.564],
    [-107.34, 39.555],
  ],
  'boundary-drawn': [
    [-107.328, 39.558],
    [-107.322, 39.558],
    [-107.322, 39.562],
    [-107.328, 39.562],
    [-107.328, 39.558],
  ],
}