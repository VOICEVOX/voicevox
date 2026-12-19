
# StyleInfo

スタイルの追加情報

## Properties

Name | Type
------------ | -------------
`id` | number
`icon` | string
`portrait` | string
`voiceSamples` | Array&lt;string&gt;

## Example

```typescript
import type { StyleInfo } from ''

// TODO: Update the object below with actual values
const example = {
  "id": null,
  "icon": null,
  "portrait": null,
  "voiceSamples": null,
} satisfies StyleInfo

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as StyleInfo
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


