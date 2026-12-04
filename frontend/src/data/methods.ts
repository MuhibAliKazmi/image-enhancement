/**
 * Metadata for the three enhancement methods implemented in
 * `src/lowlight_enhancement.py`. Names, values, and behaviour are mirrored from
 * the Python module so the interface never advertises settings the backend
 * cannot run.
 */

import type { EnhancementParams, MethodId } from '../types/enhancement'

export type MethodSpec = {
  label: string
  value: string
}

export type EnhancementMethod = {
  id: MethodId
  index: string
  name: string
  badge: string
  description: string
  specs: MethodSpec[]
}

/** Defaults mirror the constants in src/lowlight_enhancement.py. */
export const DEFAULT_ENHANCEMENT_PARAMS: EnhancementParams = {
  beta: 60,
  clipLimit: 2.0,
  tileGridSize: 8,
}

export const ENHANCEMENT_METHODS: EnhancementMethod[] = [
  {
    id: 'linear',
    index: '01',
    name: 'Linear Brightness',
    badge: '+60 offset',
    description:
      'Adds a constant 60 to every pixel with a saturating add. Shadows lift immediately, while highlights above 195 are clipped to pure white.',
    specs: [
      { label: 'Operation', value: 'cv2.add(gray, 60)' },
      { label: 'Behaviour', value: 'Saturating offset' },
    ],
  },
  {
    id: 'histogram',
    index: '02',
    name: 'Global Histogram Equalization',
    badge: 'Global CDF',
    description:
      'Remaps every intensity through the image-wide cumulative distribution. It spreads the histogram furthest, and amplifies noise in flat regions such as sky and water.',
    specs: [
      { label: 'Operation', value: 'cv2.equalizeHist' },
      { label: 'Behaviour', value: 'Global remap' },
    ],
  },
  {
    id: 'clahe',
    index: '03',
    name: 'CLAHE',
    badge: 'Local + clipped',
    description:
      'Equalizes an 8×8 grid of tiles with the local CDF slope capped at 2.0. Contrast improves where there is detail, without the noise gain of a global stretch.',
    specs: [
      { label: 'clipLimit', value: '2.0' },
      { label: 'tileGridSize', value: '8 × 8' },
    ],
  },
]
