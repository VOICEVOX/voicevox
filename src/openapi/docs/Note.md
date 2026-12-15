
# Note

音符ごとの情報。

## Properties

Name | Type
------------ | -------------
`id` | string
`key` | number
`frameLength` | number
`lyric` | string

## Example

```typescript
import type { Note } from ''

// TODO: Update the object below with actual values
const example = {
  "id": null,
  "key": null,
  "frameLength": null,
  "lyric": null,
} satisfies Note

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as Note
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


