
# Speaker

キャラクター情報

## Properties

Name | Type
------------ | -------------
`name` | string
`speakerUuid` | string
`styles` | [Array&lt;SpeakerStyle&gt;](SpeakerStyle.md)
`version` | string
`supportedFeatures` | [SpeakerSupportedFeatures](SpeakerSupportedFeatures.md)

## Example

```typescript
import type { Speaker } from ''

// TODO: Update the object below with actual values
const example = {
  "name": null,
  "speakerUuid": null,
  "styles": null,
  "version": null,
  "supportedFeatures": null,
} satisfies Speaker

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as Speaker
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


