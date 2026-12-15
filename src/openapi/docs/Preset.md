
# Preset

プリセット情報。

## Properties

Name | Type
------------ | -------------
`id` | number
`name` | string
`speakerUuid` | string
`styleId` | number
`speedScale` | number
`pitchScale` | number
`intonationScale` | number
`volumeScale` | number
`prePhonemeLength` | number
`postPhonemeLength` | number
`pauseLength` | number
`pauseLengthScale` | number

## Example

```typescript
import type { Preset } from ''

// TODO: Update the object below with actual values
const example = {
  "id": null,
  "name": null,
  "speakerUuid": null,
  "styleId": null,
  "speedScale": null,
  "pitchScale": null,
  "intonationScale": null,
  "volumeScale": null,
  "prePhonemeLength": null,
  "postPhonemeLength": null,
  "pauseLength": null,
  "pauseLengthScale": null,
} satisfies Preset

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as Preset
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


