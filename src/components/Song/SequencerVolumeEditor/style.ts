import { SEQUENCER_KEYS_WIDTH } from "@/song/viewHelper";

export const VOLUME_EDITOR_LAYOUT = {
  keyColumnWidthPx: SEQUENCER_KEYS_WIDTH,
  tooltipMinWidthPx: 56,
  tooltipClampWidthPx: 80,
  tooltipHeightPx: 28,
  tooltipOffsetPx: 16,
  endpointRadiusPx: 4,
  hoverPointRadiusPx: 3.5,
  endpointMergeDistancePx: 8,
  lyricMinWidthPx: 16,
  noteLaneHeightPx: 24,
  zeroLineDashPx: 5,
  zeroLineGapPx: 4,
} as const;

export const VOLUME_EDITOR_LINE_WIDTH = {
  volume: 2,
  hoveredVolume: 2,
  zeroLine: 1,
  guide: 1,
} as const;
