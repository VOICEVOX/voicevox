
# VvlibManifest

vvlib(VOICEVOX Library)に関する情報。

## Properties

Name | Type
------------ | -------------
`manifestVersion` | string
`name` | string
`version` | string
`uuid` | string
`brandName` | string
`engineName` | string
`engineUuid` | string

## Example

```typescript
import type { VvlibManifest } from ''

// TODO: Update the object below with actual values
const example = {
  "manifestVersion": null,
  "name": null,
  "version": null,
  "uuid": null,
  "brandName": null,
  "engineName": null,
  "engineUuid": null,
} satisfies VvlibManifest

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as VvlibManifest
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


