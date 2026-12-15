
# UserDictWord

辞書のコンパイルに使われる情報。

## Properties

Name | Type
------------ | -------------
`surface` | string
`priority` | number
`contextId` | number
`partOfSpeech` | string
`partOfSpeechDetail1` | string
`partOfSpeechDetail2` | string
`partOfSpeechDetail3` | string
`inflectionalType` | string
`inflectionalForm` | string
`stem` | string
`yomi` | string
`pronunciation` | string
`accentType` | number
`moraCount` | number
`accentAssociativeRule` | string

## Example

```typescript
import type { UserDictWord } from ''

// TODO: Update the object below with actual values
const example = {
  "surface": null,
  "priority": null,
  "contextId": null,
  "partOfSpeech": null,
  "partOfSpeechDetail1": null,
  "partOfSpeechDetail2": null,
  "partOfSpeechDetail3": null,
  "inflectionalType": null,
  "inflectionalForm": null,
  "stem": null,
  "yomi": null,
  "pronunciation": null,
  "accentType": null,
  "moraCount": null,
  "accentAssociativeRule": null,
} satisfies UserDictWord

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as UserDictWord
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


