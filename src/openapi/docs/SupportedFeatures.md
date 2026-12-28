
# SupportedFeatures

エンジンが持つ機能の一覧。

## Properties

Name | Type
------------ | -------------
`adjustMoraPitch` | boolean
`adjustPhonemeLength` | boolean
`adjustSpeedScale` | boolean
`adjustPitchScale` | boolean
`adjustIntonationScale` | boolean
`adjustVolumeScale` | boolean
`adjustPauseLength` | boolean
`interrogativeUpspeak` | boolean
`synthesisMorphing` | boolean
`sing` | boolean
`songPhonemeSeeding` | boolean
`adjustSongFrameTension` | boolean
`manageLibrary` | boolean
`returnResourceUrl` | boolean
`applyKatakanaEnglish` | boolean
`streamingSynthesis` | boolean

## Example

```typescript
import type { SupportedFeatures } from ''

// TODO: Update the object below with actual values
const example = {
  "adjustMoraPitch": null,
  "adjustPhonemeLength": null,
  "adjustSpeedScale": null,
  "adjustPitchScale": null,
  "adjustIntonationScale": null,
  "adjustVolumeScale": null,
  "adjustPauseLength": null,
  "interrogativeUpspeak": null,
  "synthesisMorphing": null,
  "sing": null,
  "songPhonemeSeeding": null,
  "adjustSongFrameTension": null,
  "manageLibrary": null,
  "returnResourceUrl": null,
  "applyKatakanaEnglish": null,
  "streamingSynthesis": null,
} satisfies SupportedFeatures

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as SupportedFeatures
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


