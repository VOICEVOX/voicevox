
# FrameAudioQuery

フレームごとの音声合成用のクエリ。

## Properties

Name | Type
------------ | -------------
`f0` | Array&lt;number&gt;
`tension` | Array&lt;number&gt;
`volume` | Array&lt;number&gt;
`phonemes` | [Array&lt;FramePhoneme&gt;](FramePhoneme.md)
`volumeScale` | number
`outputSamplingRate` | number
`outputStereo` | boolean

## Example

```typescript
import type { FrameAudioQuery } from ''

// TODO: Update the object below with actual values
const example = {
  "f0": null,
  "tension": null,
  "volume": null,
  "phonemes": null,
  "volumeScale": null,
  "outputSamplingRate": null,
  "outputStereo": null,
} satisfies FrameAudioQuery

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as FrameAudioQuery
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


