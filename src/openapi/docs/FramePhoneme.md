
# FramePhoneme

音素の情報。

## Properties

Name | Type
------------ | -------------
`phoneme` | string
`frameLength` | number
`noteId` | string
`seeding` | [Seeding](Seeding.md)

## Example

```typescript
import type { FramePhoneme } from ''

// TODO: Update the object below with actual values
const example = {
  "phoneme": null,
  "frameLength": null,
  "noteId": null,
  "seeding": null,
} satisfies FramePhoneme

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as FramePhoneme
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


