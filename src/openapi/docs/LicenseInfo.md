
# LicenseInfo

依存ライブラリのライセンス情報。

## Properties

Name | Type
------------ | -------------
`name` | string
`version` | string
`license` | string
`text` | string

## Example

```typescript
import type { LicenseInfo } from ''

// TODO: Update the object below with actual values
const example = {
  "name": null,
  "version": null,
  "license": null,
  "text": null,
} satisfies LicenseInfo

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as LicenseInfo
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


