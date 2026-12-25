
# DownloadableLibraryInfo

ダウンロード可能な音声ライブラリの情報。

## Properties

Name | Type
------------ | -------------
`name` | string
`uuid` | string
`version` | string
`downloadUrl` | string
`bytes` | number
`speakers` | [Array&lt;LibrarySpeaker&gt;](LibrarySpeaker.md)

## Example

```typescript
import type { DownloadableLibraryInfo } from ''

// TODO: Update the object below with actual values
const example = {
  "name": null,
  "uuid": null,
  "version": null,
  "downloadUrl": null,
  "bytes": null,
  "speakers": null,
} satisfies DownloadableLibraryInfo

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as DownloadableLibraryInfo
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


