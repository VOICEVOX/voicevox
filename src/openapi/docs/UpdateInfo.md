
# UpdateInfo

エンジンのアップデート情報。

## Properties

Name | Type
------------ | -------------
`version` | string
`descriptions` | Array&lt;string&gt;
`contributors` | Array&lt;string&gt;

## Example

```typescript
import type { UpdateInfo } from ''

// TODO: Update the object below with actual values
const example = {
  "version": null,
  "descriptions": null,
  "contributors": null,
} satisfies UpdateInfo

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as UpdateInfo
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


