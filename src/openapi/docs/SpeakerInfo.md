
# SpeakerInfo

キャラクターの追加情報

## Properties

Name | Type
------------ | -------------
`policy` | string
`portrait` | string
`styleInfos` | [Array&lt;StyleInfo&gt;](StyleInfo.md)

## Example

```typescript
import type { SpeakerInfo } from ''

// TODO: Update the object below with actual values
const example = {
  "policy": null,
  "portrait": null,
  "styleInfos": null,
} satisfies SpeakerInfo

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as SpeakerInfo
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


