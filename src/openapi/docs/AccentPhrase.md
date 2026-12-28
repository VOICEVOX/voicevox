
# AccentPhrase

アクセント句ごとの情報。

## Properties

Name | Type
------------ | -------------
`moras` | [Array&lt;Mora&gt;](Mora.md)
`accent` | number
`pauseMora` | [Mora](Mora.md)
`isInterrogative` | boolean

## Example

```typescript
import type { AccentPhrase } from ''

// TODO: Update the object below with actual values
const example = {
  "moras": null,
  "accent": null,
  "pauseMora": null,
  "isInterrogative": null,
} satisfies AccentPhrase

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as AccentPhrase
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


