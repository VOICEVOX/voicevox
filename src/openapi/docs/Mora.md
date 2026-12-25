
# Mora

モーラ（子音＋母音）ごとの情報。

## Properties

Name | Type
------------ | -------------
`text` | string
`consonant` | string
`consonantLength` | number
`vowel` | string
`vowelLength` | number
`pitch` | number

## Example

```typescript
import type { Mora } from ''

// TODO: Update the object below with actual values
const example = {
  "text": null,
  "consonant": null,
  "consonantLength": null,
  "vowel": null,
  "vowelLength": null,
  "pitch": null,
} satisfies Mora

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as Mora
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


