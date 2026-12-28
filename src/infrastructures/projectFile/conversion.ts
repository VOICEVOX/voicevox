import type { ProjectFileTrack } from "./type";
import type { Track } from "@/domain/project/type";
import { mapToRecord, recordToMap } from "@/song/utility";

export function toProjectFileTrack(track: Track): ProjectFileTrack {
  return {
    name: track.name,
    singer: track.singer,
    singingTeacher: track.singingTeacher,
    keyRangeAdjustment: track.keyRangeAdjustment,
    volumeRangeAdjustment: track.volumeRangeAdjustment,
    notes: track.notes,
    pitchEditData: track.pitchEditData,
    volumeEditData: track.volumeEditData,
    tensionEditData: track.tensionEditData,
    phonemeTimingEditData: mapToRecord(track.phonemeTimingEditData),
    solo: track.solo,
    mute: track.mute,
    gain: track.gain,
    pan: track.pan,
  };
}

export function toEditorTrack(projectFileTrack: ProjectFileTrack): Track {
  return {
    name: projectFileTrack.name,
    singer: projectFileTrack.singer,
    singingTeacher: projectFileTrack.singingTeacher,
    keyRangeAdjustment: projectFileTrack.keyRangeAdjustment,
    volumeRangeAdjustment: projectFileTrack.volumeRangeAdjustment,
    notes: projectFileTrack.notes,
    pitchEditData: projectFileTrack.pitchEditData,
    volumeEditData: projectFileTrack.volumeEditData,
    tensionEditData: projectFileTrack.tensionEditData,
    phonemeTimingEditData: recordToMap(projectFileTrack.phonemeTimingEditData),
    solo: projectFileTrack.solo,
    mute: projectFileTrack.mute,
    gain: projectFileTrack.gain,
    pan: projectFileTrack.pan,
  };
}
