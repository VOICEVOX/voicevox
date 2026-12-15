
# AudioQuery

音声合成用のクエリ。

## Properties

Name | Type
------------ | -------------
`accentPhrases` | [Array&lt;AccentPhrase&gt;](AccentPhrase.md)
`speedScale` | number
`pitchScale` | number
`intonationScale` | number
`volumeScale` | number
`prePhonemeLength` | number
`postPhonemeLength` | number
`pauseLength` | number
`pauseLengthScale` | number
`outputSamplingRate` | number
`outputStereo` | boolean
`kana` | string

## Example

```typescript
import type { AudioQuery } from ''

// TODO: Update the object below with actual values
const example = {
  "accentPhrases": null,
  "speedScale": null,
  "pitchScale": null,
  "intonationScale": null,
  "volumeScale": null,
  "prePhonemeLength": null,
  "postPhonemeLength": null,
  "pauseLength": null,
  "pauseLengthScale": null,
  "outputSamplingRate": null,
  "outputStereo": null,
  "kana": null,
} satisfies AudioQuery

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as AudioQuery
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


