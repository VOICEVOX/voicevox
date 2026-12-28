
# EngineManifest

エンジン自体に関する情報。

## Properties

Name | Type
------------ | -------------
`manifestVersion` | string
`name` | string
`brandName` | string
`uuid` | string
`url` | string
`icon` | string
`defaultSamplingRate` | number
`frameRate` | number
`termsOfService` | string
`updateInfos` | [Array&lt;UpdateInfo&gt;](UpdateInfo.md)
`dependencyLicenses` | [Array&lt;LicenseInfo&gt;](LicenseInfo.md)
`supportedVvlibManifestVersion` | string
`supportedFeatures` | [SupportedFeatures](SupportedFeatures.md)

## Example

```typescript
import type { EngineManifest } from ''

// TODO: Update the object below with actual values
const example = {
  "manifestVersion": null,
  "name": null,
  "brandName": null,
  "uuid": null,
  "url": null,
  "icon": null,
  "defaultSamplingRate": null,
  "frameRate": null,
  "termsOfService": null,
  "updateInfos": null,
  "dependencyLicenses": null,
  "supportedVvlibManifestVersion": null,
  "supportedFeatures": null,
} satisfies EngineManifest

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as EngineManifest
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


