# DefaultApi

All URIs are relative to *http://localhost*

| Method | HTTP request | Description |
|------------- | ------------- | -------------|
| [**accentPhrases**](DefaultApi.md#accentphrases) | **POST** /accent_phrases | テキストからアクセント句を得る |
| [**addPreset**](DefaultApi.md#addpreset) | **POST** /add_preset | Add Preset |
| [**addUserDictWord**](DefaultApi.md#adduserdictword) | **POST** /user_dict_word | Add User Dict Word |
| [**audioQuery**](DefaultApi.md#audioquery) | **POST** /audio_query | 音声合成用のクエリを作成する |
| [**audioQueryFromPreset**](DefaultApi.md#audioqueryfrompreset) | **POST** /audio_query_from_preset | 音声合成用のクエリをプリセットを用いて作成する |
| [**cancellableSynthesis**](DefaultApi.md#cancellablesynthesis) | **POST** /cancellable_synthesis | 音声合成する（キャンセル可能） |
| [**connectWaves**](DefaultApi.md#connectwaves) | **POST** /connect_waves | base64エンコードされた複数のwavデータを一つに結合する |
| [**coreVersions**](DefaultApi.md#coreversions) | **GET** /core_versions | Core Versions |
| [**deletePreset**](DefaultApi.md#deletepreset) | **POST** /delete_preset | Delete Preset |
| [**deleteUserDictWord**](DefaultApi.md#deleteuserdictword) | **DELETE** /user_dict_word/{word_uuid} | Delete User Dict Word |
| [**downloadableLibraries**](DefaultApi.md#downloadablelibraries) | **GET** /downloadable_libraries | Downloadable Libraries |
| [**engineManifest**](DefaultApi.md#enginemanifest) | **GET** /engine_manifest | Engine Manifest |
| [**frameSynthesis**](DefaultApi.md#framesynthesis) | **POST** /frame_synthesis | Frame Synthesis |
| [**getPortalPage**](DefaultApi.md#getportalpage) | **GET** / | Get Portal Page |
| [**getPresets**](DefaultApi.md#getpresets) | **GET** /presets | Get Presets |
| [**getUserDictWords**](DefaultApi.md#getuserdictwords) | **GET** /user_dict | Get User Dict Words |
| [**importUserDictWords**](DefaultApi.md#importuserdictwords) | **POST** /import_user_dict | Import User Dict Words |
| [**initializeSpeaker**](DefaultApi.md#initializespeaker) | **POST** /initialize_speaker | Initialize Speaker |
| [**installLibrary**](DefaultApi.md#installlibrary) | **POST** /install_library/{library_uuid} | Install Library |
| [**installedLibraries**](DefaultApi.md#installedlibraries) | **GET** /installed_libraries | Installed Libraries |
| [**isInitializedSpeaker**](DefaultApi.md#isinitializedspeaker) | **GET** /is_initialized_speaker | Is Initialized Speaker |
| [**moraData**](DefaultApi.md#moradata) | **POST** /mora_data | アクセント句から音素の長さと音高を得る |
| [**moraLength**](DefaultApi.md#moralength) | **POST** /mora_length | アクセント句から音素の長さを得る |
| [**moraPitch**](DefaultApi.md#morapitch) | **POST** /mora_pitch | アクセント句から音高を得る |
| [**morphableTargets**](DefaultApi.md#morphabletargets) | **POST** /morphable_targets | 指定したスタイルに対してエンジン内のキャラクターがモーフィングが可能か判定する |
| [**multiSynthesis**](DefaultApi.md#multisynthesis) | **POST** /multi_synthesis | 複数まとめて音声合成する |
| [**rewriteUserDictWord**](DefaultApi.md#rewriteuserdictword) | **PUT** /user_dict_word/{word_uuid} | Rewrite User Dict Word |
| [**settingGet**](DefaultApi.md#settingget) | **GET** /setting | Setting Get |
| [**settingPost**](DefaultApi.md#settingpost) | **POST** /setting | Setting Post |
| [**singFrameAudioQuery**](DefaultApi.md#singframeaudioquery) | **POST** /sing_frame_audio_query | 歌唱音声合成用のクエリを作成する |
| [**singFrameF0**](DefaultApi.md#singframef0) | **POST** /sing_frame_f0 | 楽譜・歌唱音声合成用のクエリからフレームごとの基本周波数を得る |
| [**singFrameVolume**](DefaultApi.md#singframevolume) | **POST** /sing_frame_volume | 楽譜・歌唱音声合成用のクエリからフレームごとの音量を得る |
| [**singerInfo**](DefaultApi.md#singerinfo) | **GET** /singer_info | Singer Info |
| [**singers**](DefaultApi.md#singers) | **GET** /singers | Singers |
| [**speakerInfo**](DefaultApi.md#speakerinfo) | **GET** /speaker_info | Speaker Info |
| [**speakers**](DefaultApi.md#speakers) | **GET** /speakers | Speakers |
| [**streamingSynthesis**](DefaultApi.md#streamingsynthesis) | **POST** /streaming_synthesis | ストリーミングで音声合成する |
| [**supportedDevices**](DefaultApi.md#supporteddevices) | **GET** /supported_devices | Supported Devices |
| [**synthesis**](DefaultApi.md#synthesis) | **POST** /synthesis | 音声合成する |
| [**synthesisMorphing**](DefaultApi.md#synthesismorphing) | **POST** /synthesis_morphing | 2種類のスタイルでモーフィングした音声を合成する |
| [**uninstallLibrary**](DefaultApi.md#uninstalllibrary) | **POST** /uninstall_library/{library_uuid} | Uninstall Library |
| [**updatePreset**](DefaultApi.md#updatepreset) | **POST** /update_preset | Update Preset |
| [**validateKana**](DefaultApi.md#validatekana) | **POST** /validate_kana | テキストがAquesTalk 風記法に従っているか判定する |
| [**version**](DefaultApi.md#version) | **GET** /version | Version |



## accentPhrases

> Array&lt;AccentPhrase&gt; accentPhrases(text, speaker, isKana, enableKatakanaEnglish, coreVersion)

テキストからアクセント句を得る

テキストからアクセント句を得ます。  is_kanaが&#x60;true&#x60;のとき、テキストは次のAquesTalk 風記法で解釈されます。デフォルトは&#x60;false&#x60;です。 * 全てのカナはカタカナで記述される * アクセント句は&#x60;/&#x60;または&#x60;、&#x60;で区切る。&#x60;、&#x60;で区切った場合に限り無音区間が挿入される。 * カナの手前に&#x60;_&#x60;を入れるとそのカナは無声化される * アクセント位置を&#x60;\&#39;&#x60;で指定する。全てのアクセント句にはアクセント位置を1つ指定する必要がある。 * アクセント句末に&#x60;？&#x60;(全角)を入れることにより疑問文の発音ができる。 enable_katakana_englishが&#x60;true&#x60;のとき、テキスト中の読みが不明な英単語をカタカナ読みにします。デフォルトは&#x60;true&#x60;です。 is_kanaが&#x60;true&#x60;のとき、enable_katakana_englishの値は無視されます。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { AccentPhrasesRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // string
    text: text_example,
    // number
    speaker: 56,
    // boolean (optional)
    isKana: true,
    // boolean (optional)
    enableKatakanaEnglish: true,
    // string (optional)
    coreVersion: coreVersion_example,
  } satisfies AccentPhrasesRequest;

  try {
    const data = await api.accentPhrases(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **text** | `string` |  | [Defaults to `undefined`] |
| **speaker** | `number` |  | [Defaults to `undefined`] |
| **isKana** | `boolean` |  | [Optional] [Defaults to `false`] |
| **enableKatakanaEnglish** | `boolean` |  | [Optional] [Defaults to `true`] |
| **coreVersion** | `string` |  | [Optional] [Defaults to `undefined`] |

### Return type

[**Array&lt;AccentPhrase&gt;**](AccentPhrase.md)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Successful Response |  -  |
| **400** | 読み仮名のパースに失敗 |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## addPreset

> number addPreset(preset)

Add Preset

新しいプリセットを追加します。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { AddPresetRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // Preset
    preset: ...,
  } satisfies AddPresetRequest;

  try {
    const data = await api.addPreset(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **preset** | [Preset](Preset.md) |  | |

### Return type

**number**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: `application/json`
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | 追加したプリセットのプリセットID |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## addUserDictWord

> string addUserDictWord(surface, pronunciation, accentType, wordType, priority)

Add User Dict Word

ユーザー辞書に言葉を追加します。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { AddUserDictWordRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // string | 言葉の表層形
    surface: surface_example,
    // string | 言葉の発音（カタカナ）
    pronunciation: pronunciation_example,
    // number | アクセント型（音が下がる場所を指す）
    accentType: 56,
    // WordTypes | PROPER_NOUN（固有名詞）、COMMON_NOUN（普通名詞）、VERB（動詞）、ADJECTIVE（形容詞）、SUFFIX（語尾）のいずれか (optional)
    wordType: ...,
    // number | 単語の優先度（0から10までの整数）。数字が大きいほど優先度が高くなる。1から9までの値を指定することを推奨 (optional)
    priority: 56,
  } satisfies AddUserDictWordRequest;

  try {
    const data = await api.addUserDictWord(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **surface** | `string` | 言葉の表層形 | [Defaults to `undefined`] |
| **pronunciation** | `string` | 言葉の発音（カタカナ） | [Defaults to `undefined`] |
| **accentType** | `number` | アクセント型（音が下がる場所を指す） | [Defaults to `undefined`] |
| **wordType** | `WordTypes` | PROPER_NOUN（固有名詞）、COMMON_NOUN（普通名詞）、VERB（動詞）、ADJECTIVE（形容詞）、SUFFIX（語尾）のいずれか | [Optional] [Defaults to `undefined`] [Enum: PROPER_NOUN, COMMON_NOUN, VERB, ADJECTIVE, SUFFIX] |
| **priority** | `number` | 単語の優先度（0から10までの整数）。数字が大きいほど優先度が高くなる。1から9までの値を指定することを推奨 | [Optional] [Defaults to `undefined`] |

### Return type

**string**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Successful Response |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## audioQuery

> AudioQuery audioQuery(text, speaker, enableKatakanaEnglish, coreVersion)

音声合成用のクエリを作成する

音声合成用のクエリの初期値を得ます。ここで得られたクエリはそのまま音声合成に利用できます。各値の意味は&#x60;Schemas&#x60;を参照してください。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { AudioQueryRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // string
    text: text_example,
    // number
    speaker: 56,
    // boolean (optional)
    enableKatakanaEnglish: true,
    // string (optional)
    coreVersion: coreVersion_example,
  } satisfies AudioQueryRequest;

  try {
    const data = await api.audioQuery(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **text** | `string` |  | [Defaults to `undefined`] |
| **speaker** | `number` |  | [Defaults to `undefined`] |
| **enableKatakanaEnglish** | `boolean` |  | [Optional] [Defaults to `true`] |
| **coreVersion** | `string` |  | [Optional] [Defaults to `undefined`] |

### Return type

[**AudioQuery**](AudioQuery.md)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Successful Response |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## audioQueryFromPreset

> AudioQuery audioQueryFromPreset(text, presetId, enableKatakanaEnglish, coreVersion)

音声合成用のクエリをプリセットを用いて作成する

音声合成用のクエリの初期値を得ます。ここで得られたクエリはそのまま音声合成に利用できます。各値の意味は&#x60;Schemas&#x60;を参照してください。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { AudioQueryFromPresetRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // string
    text: text_example,
    // number
    presetId: 56,
    // boolean (optional)
    enableKatakanaEnglish: true,
    // string (optional)
    coreVersion: coreVersion_example,
  } satisfies AudioQueryFromPresetRequest;

  try {
    const data = await api.audioQueryFromPreset(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **text** | `string` |  | [Defaults to `undefined`] |
| **presetId** | `number` |  | [Defaults to `undefined`] |
| **enableKatakanaEnglish** | `boolean` |  | [Optional] [Defaults to `true`] |
| **coreVersion** | `string` |  | [Optional] [Defaults to `undefined`] |

### Return type

[**AudioQuery**](AudioQuery.md)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Successful Response |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## cancellableSynthesis

> Blob cancellableSynthesis(speaker, audioQuery, enableInterrogativeUpspeak, coreVersion)

音声合成する（キャンセル可能）

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { CancellableSynthesisRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // number
    speaker: 56,
    // AudioQuery
    audioQuery: ...,
    // boolean (optional)
    enableInterrogativeUpspeak: true,
    // string (optional)
    coreVersion: coreVersion_example,
  } satisfies CancellableSynthesisRequest;

  try {
    const data = await api.cancellableSynthesis(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **speaker** | `number` |  | [Defaults to `undefined`] |
| **audioQuery** | [AudioQuery](AudioQuery.md) |  | |
| **enableInterrogativeUpspeak** | `boolean` |  | [Optional] [Defaults to `true`] |
| **coreVersion** | `string` |  | [Optional] [Defaults to `undefined`] |

### Return type

**Blob**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: `application/json`
- **Accept**: `audio/wav`, `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Successful Response |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## connectWaves

> Blob connectWaves(requestBody)

base64エンコードされた複数のwavデータを一つに結合する

base64エンコードされたwavデータを一纏めにし、wavファイルで返します。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { ConnectWavesRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // Array<string>
    requestBody: ...,
  } satisfies ConnectWavesRequest;

  try {
    const data = await api.connectWaves(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **requestBody** | `Array<string>` |  | |

### Return type

**Blob**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: `application/json`
- **Accept**: `audio/wav`, `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Successful Response |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## coreVersions

> Array&lt;string&gt; coreVersions()

Core Versions

利用可能なコアのバージョン一覧を取得します。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { CoreVersionsRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  try {
    const data = await api.coreVersions();
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters

This endpoint does not need any parameter.

### Return type

**Array<string>**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Successful Response |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## deletePreset

> deletePreset(id)

Delete Preset

既存のプリセットを削除します。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { DeletePresetRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // number | 削除するプリセットのプリセットID
    id: 56,
  } satisfies DeletePresetRequest;

  try {
    const data = await api.deletePreset(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **id** | `number` | 削除するプリセットのプリセットID | [Defaults to `undefined`] |

### Return type

`void` (Empty response body)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **204** | Successful Response |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## deleteUserDictWord

> deleteUserDictWord(wordUuid)

Delete User Dict Word

ユーザー辞書に登録されている言葉を削除します。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { DeleteUserDictWordRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // string | 削除する言葉のUUID
    wordUuid: wordUuid_example,
  } satisfies DeleteUserDictWordRequest;

  try {
    const data = await api.deleteUserDictWord(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **wordUuid** | `string` | 削除する言葉のUUID | [Defaults to `undefined`] |

### Return type

`void` (Empty response body)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **204** | Successful Response |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## downloadableLibraries

> Array&lt;DownloadableLibraryInfo&gt; downloadableLibraries()

Downloadable Libraries

ダウンロード可能な音声ライブラリの情報を返します。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { DownloadableLibrariesRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  try {
    const data = await api.downloadableLibraries();
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters

This endpoint does not need any parameter.

### Return type

[**Array&lt;DownloadableLibraryInfo&gt;**](DownloadableLibraryInfo.md)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | ダウンロード可能な音声ライブラリの情報リスト |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## engineManifest

> EngineManifest engineManifest()

Engine Manifest

エンジンマニフェストを取得します。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { EngineManifestRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  try {
    const data = await api.engineManifest();
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters

This endpoint does not need any parameter.

### Return type

[**EngineManifest**](EngineManifest.md)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Successful Response |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## frameSynthesis

> Blob frameSynthesis(speaker, frameAudioQuery, coreVersion)

Frame Synthesis

歌唱音声合成を行います。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { FrameSynthesisRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // number
    speaker: 56,
    // FrameAudioQuery
    frameAudioQuery: ...,
    // string (optional)
    coreVersion: coreVersion_example,
  } satisfies FrameSynthesisRequest;

  try {
    const data = await api.frameSynthesis(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **speaker** | `number` |  | [Defaults to `undefined`] |
| **frameAudioQuery** | [FrameAudioQuery](FrameAudioQuery.md) |  | |
| **coreVersion** | `string` |  | [Optional] [Defaults to `undefined`] |

### Return type

**Blob**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: `application/json`
- **Accept**: `audio/wav`, `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Successful Response |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## getPortalPage

> string getPortalPage()

Get Portal Page

ポータルページを返します。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { GetPortalPageRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  try {
    const data = await api.getPortalPage();
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters

This endpoint does not need any parameter.

### Return type

**string**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `text/html`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Successful Response |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## getPresets

> Array&lt;Preset&gt; getPresets()

Get Presets

エンジンが保持しているプリセットの設定を返します。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { GetPresetsRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  try {
    const data = await api.getPresets();
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters

This endpoint does not need any parameter.

### Return type

[**Array&lt;Preset&gt;**](Preset.md)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | プリセットのリスト |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## getUserDictWords

> { [key: string]: UserDictWord; } getUserDictWords()

Get User Dict Words

ユーザー辞書に登録されている単語の一覧を返します。  単語の表層形(surface)は正規化済みの物を返します。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { GetUserDictWordsRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  try {
    const data = await api.getUserDictWords();
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters

This endpoint does not need any parameter.

### Return type

[**{ [key: string]: UserDictWord; }**](UserDictWord.md)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | 単語のUUIDとその詳細 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## importUserDictWords

> importUserDictWords(override, requestBody)

Import User Dict Words

他のユーザー辞書をインポートします。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { ImportUserDictWordsRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // boolean | 重複したエントリがあった場合、上書きするかどうか
    override: true,
    // { [key: string]: UserDictWord; }
    requestBody: ...,
  } satisfies ImportUserDictWordsRequest;

  try {
    const data = await api.importUserDictWords(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **override** | `boolean` | 重複したエントリがあった場合、上書きするかどうか | [Defaults to `undefined`] |
| **requestBody** | `{ [key: string]: UserDictWord; }` |  | |

### Return type

`void` (Empty response body)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: `application/json`
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **204** | Successful Response |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## initializeSpeaker

> initializeSpeaker(speaker, skipReinit, coreVersion)

Initialize Speaker

指定されたスタイルを初期化します。  実行しなくても他のAPIは使用できますが、初回実行時に時間がかかることがあります。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { InitializeSpeakerRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // number
    speaker: 56,
    // boolean | 既に初期化済みのスタイルの再初期化をスキップするかどうか (optional)
    skipReinit: true,
    // string (optional)
    coreVersion: coreVersion_example,
  } satisfies InitializeSpeakerRequest;

  try {
    const data = await api.initializeSpeaker(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **speaker** | `number` |  | [Defaults to `undefined`] |
| **skipReinit** | `boolean` | 既に初期化済みのスタイルの再初期化をスキップするかどうか | [Optional] [Defaults to `false`] |
| **coreVersion** | `string` |  | [Optional] [Defaults to `undefined`] |

### Return type

`void` (Empty response body)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **204** | Successful Response |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## installLibrary

> installLibrary(libraryUuid)

Install Library

音声ライブラリをインストールします。  音声ライブラリのZIPファイルをリクエストボディとして送信してください。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { InstallLibraryRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // string | 音声ライブラリのID
    libraryUuid: libraryUuid_example,
  } satisfies InstallLibraryRequest;

  try {
    const data = await api.installLibrary(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **libraryUuid** | `string` | 音声ライブラリのID | [Defaults to `undefined`] |

### Return type

`void` (Empty response body)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **204** | Successful Response |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## installedLibraries

> { [key: string]: InstalledLibraryInfo; } installedLibraries()

Installed Libraries

インストールした音声ライブラリの情報を返します。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { InstalledLibrariesRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  try {
    const data = await api.installedLibraries();
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters

This endpoint does not need any parameter.

### Return type

[**{ [key: string]: InstalledLibraryInfo; }**](InstalledLibraryInfo.md)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | インストールした音声ライブラリの情報 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## isInitializedSpeaker

> boolean isInitializedSpeaker(speaker, coreVersion)

Is Initialized Speaker

指定されたスタイルが初期化されているかどうかを返します。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { IsInitializedSpeakerRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // number
    speaker: 56,
    // string (optional)
    coreVersion: coreVersion_example,
  } satisfies IsInitializedSpeakerRequest;

  try {
    const data = await api.isInitializedSpeaker(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **speaker** | `number` |  | [Defaults to `undefined`] |
| **coreVersion** | `string` |  | [Optional] [Defaults to `undefined`] |

### Return type

**boolean**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Successful Response |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## moraData

> Array&lt;AccentPhrase&gt; moraData(speaker, accentPhrase, coreVersion)

アクセント句から音素の長さと音高を得る

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { MoraDataRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // number
    speaker: 56,
    // Array<AccentPhrase>
    accentPhrase: ...,
    // string (optional)
    coreVersion: coreVersion_example,
  } satisfies MoraDataRequest;

  try {
    const data = await api.moraData(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **speaker** | `number` |  | [Defaults to `undefined`] |
| **accentPhrase** | `Array<AccentPhrase>` |  | |
| **coreVersion** | `string` |  | [Optional] [Defaults to `undefined`] |

### Return type

[**Array&lt;AccentPhrase&gt;**](AccentPhrase.md)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: `application/json`
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Successful Response |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## moraLength

> Array&lt;AccentPhrase&gt; moraLength(speaker, accentPhrase, coreVersion)

アクセント句から音素の長さを得る

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { MoraLengthRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // number
    speaker: 56,
    // Array<AccentPhrase>
    accentPhrase: ...,
    // string (optional)
    coreVersion: coreVersion_example,
  } satisfies MoraLengthRequest;

  try {
    const data = await api.moraLength(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **speaker** | `number` |  | [Defaults to `undefined`] |
| **accentPhrase** | `Array<AccentPhrase>` |  | |
| **coreVersion** | `string` |  | [Optional] [Defaults to `undefined`] |

### Return type

[**Array&lt;AccentPhrase&gt;**](AccentPhrase.md)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: `application/json`
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Successful Response |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## moraPitch

> Array&lt;AccentPhrase&gt; moraPitch(speaker, accentPhrase, coreVersion)

アクセント句から音高を得る

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { MoraPitchRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // number
    speaker: 56,
    // Array<AccentPhrase>
    accentPhrase: ...,
    // string (optional)
    coreVersion: coreVersion_example,
  } satisfies MoraPitchRequest;

  try {
    const data = await api.moraPitch(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **speaker** | `number` |  | [Defaults to `undefined`] |
| **accentPhrase** | `Array<AccentPhrase>` |  | |
| **coreVersion** | `string` |  | [Optional] [Defaults to `undefined`] |

### Return type

[**Array&lt;AccentPhrase&gt;**](AccentPhrase.md)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: `application/json`
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Successful Response |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## morphableTargets

> Array&lt;{ [key: string]: MorphableTargetInfo; }&gt; morphableTargets(requestBody, coreVersion)

指定したスタイルに対してエンジン内のキャラクターがモーフィングが可能か判定する

指定されたベーススタイルに対してエンジン内の各キャラクターがモーフィング機能を利用可能か返します。  モーフィングの許可/禁止は&#x60;/speakers&#x60;の&#x60;speaker.supported_features.synthesis_morphing&#x60;に記載されています。 プロパティが存在しない場合は、モーフィングが許可されているとみなします。 返り値のスタイルIDはstring型なので注意。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { MorphableTargetsRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // Array<number>
    requestBody: ...,
    // string (optional)
    coreVersion: coreVersion_example,
  } satisfies MorphableTargetsRequest;

  try {
    const data = await api.morphableTargets(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **requestBody** | `Array<number>` |  | |
| **coreVersion** | `string` |  | [Optional] [Defaults to `undefined`] |

### Return type

**Array<{ [key: string]: MorphableTargetInfo; }>**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: `application/json`
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Successful Response |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## multiSynthesis

> Blob multiSynthesis(speaker, audioQuery, enableInterrogativeUpspeak, coreVersion)

複数まとめて音声合成する

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { MultiSynthesisRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // number
    speaker: 56,
    // Array<AudioQuery>
    audioQuery: ...,
    // boolean | 疑問系のテキストが与えられたら語尾を自動調整する (optional)
    enableInterrogativeUpspeak: true,
    // string (optional)
    coreVersion: coreVersion_example,
  } satisfies MultiSynthesisRequest;

  try {
    const data = await api.multiSynthesis(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **speaker** | `number` |  | [Defaults to `undefined`] |
| **audioQuery** | `Array<AudioQuery>` |  | |
| **enableInterrogativeUpspeak** | `boolean` | 疑問系のテキストが与えられたら語尾を自動調整する | [Optional] [Defaults to `true`] |
| **coreVersion** | `string` |  | [Optional] [Defaults to `undefined`] |

### Return type

**Blob**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: `application/json`
- **Accept**: `application/zip`, `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Successful Response |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## rewriteUserDictWord

> rewriteUserDictWord(wordUuid, surface, pronunciation, accentType, wordType, priority)

Rewrite User Dict Word

ユーザー辞書に登録されている言葉を更新します。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { RewriteUserDictWordRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // string | 更新する言葉のUUID
    wordUuid: wordUuid_example,
    // string | 言葉の表層形
    surface: surface_example,
    // string | 言葉の発音（カタカナ）
    pronunciation: pronunciation_example,
    // number | アクセント型（音が下がる場所を指す）
    accentType: 56,
    // WordTypes | PROPER_NOUN（固有名詞）、COMMON_NOUN（普通名詞）、VERB（動詞）、ADJECTIVE（形容詞）、SUFFIX（語尾）のいずれか (optional)
    wordType: ...,
    // number | 単語の優先度（0から10までの整数）。数字が大きいほど優先度が高くなる。1から9までの値を指定することを推奨。 (optional)
    priority: 56,
  } satisfies RewriteUserDictWordRequest;

  try {
    const data = await api.rewriteUserDictWord(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **wordUuid** | `string` | 更新する言葉のUUID | [Defaults to `undefined`] |
| **surface** | `string` | 言葉の表層形 | [Defaults to `undefined`] |
| **pronunciation** | `string` | 言葉の発音（カタカナ） | [Defaults to `undefined`] |
| **accentType** | `number` | アクセント型（音が下がる場所を指す） | [Defaults to `undefined`] |
| **wordType** | `WordTypes` | PROPER_NOUN（固有名詞）、COMMON_NOUN（普通名詞）、VERB（動詞）、ADJECTIVE（形容詞）、SUFFIX（語尾）のいずれか | [Optional] [Defaults to `undefined`] [Enum: PROPER_NOUN, COMMON_NOUN, VERB, ADJECTIVE, SUFFIX] |
| **priority** | `number` | 単語の優先度（0から10までの整数）。数字が大きいほど優先度が高くなる。1から9までの値を指定することを推奨。 | [Optional] [Defaults to `undefined`] |

### Return type

`void` (Empty response body)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **204** | Successful Response |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## settingGet

> settingGet()

Setting Get

設定ページを返します。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { SettingGetRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  try {
    const data = await api.settingGet();
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters

This endpoint does not need any parameter.

### Return type

`void` (Empty response body)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: Not defined


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Successful Response |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## settingPost

> settingPost(corsPolicyMode, allowOrigin)

Setting Post

設定を更新します。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { SettingPostRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // CorsPolicyMode
    corsPolicyMode: ...,
    // string (optional)
    allowOrigin: allowOrigin_example,
  } satisfies SettingPostRequest;

  try {
    const data = await api.settingPost(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **corsPolicyMode** | `CorsPolicyMode` |  | [Defaults to `undefined`] [Enum: all, localapps] |
| **allowOrigin** | `string` |  | [Optional] [Defaults to `undefined`] |

### Return type

`void` (Empty response body)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: `application/x-www-form-urlencoded`
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **204** | Successful Response |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## singFrameAudioQuery

> FrameAudioQuery singFrameAudioQuery(speaker, score, coreVersion)

歌唱音声合成用のクエリを作成する

歌唱音声合成用のクエリの初期値を得ます。ここで得られたクエリはそのまま歌唱音声合成に利用できます。各値の意味は&#x60;Schemas&#x60;を参照してください。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { SingFrameAudioQueryRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // number
    speaker: 56,
    // Score
    score: ...,
    // string (optional)
    coreVersion: coreVersion_example,
  } satisfies SingFrameAudioQueryRequest;

  try {
    const data = await api.singFrameAudioQuery(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **speaker** | `number` |  | [Defaults to `undefined`] |
| **score** | [Score](Score.md) |  | |
| **coreVersion** | `string` |  | [Optional] [Defaults to `undefined`] |

### Return type

[**FrameAudioQuery**](FrameAudioQuery.md)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: `application/json`
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Successful Response |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## singFrameF0

> Array&lt;number&gt; singFrameF0(speaker, bodySingFrameF0, coreVersion)

楽譜・歌唱音声合成用のクエリからフレームごとの基本周波数を得る

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { SingFrameF0Request } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // number
    speaker: 56,
    // BodySingFrameF0
    bodySingFrameF0: ...,
    // string (optional)
    coreVersion: coreVersion_example,
  } satisfies SingFrameF0Request;

  try {
    const data = await api.singFrameF0(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **speaker** | `number` |  | [Defaults to `undefined`] |
| **bodySingFrameF0** | [BodySingFrameF0](BodySingFrameF0.md) |  | |
| **coreVersion** | `string` |  | [Optional] [Defaults to `undefined`] |

### Return type

**Array<number>**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: `application/json`
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Successful Response |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## singFrameVolume

> Array&lt;number&gt; singFrameVolume(speaker, bodySingFrameVolume, coreVersion)

楽譜・歌唱音声合成用のクエリからフレームごとの音量を得る

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { SingFrameVolumeRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // number
    speaker: 56,
    // BodySingFrameVolume
    bodySingFrameVolume: ...,
    // string (optional)
    coreVersion: coreVersion_example,
  } satisfies SingFrameVolumeRequest;

  try {
    const data = await api.singFrameVolume(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **speaker** | `number` |  | [Defaults to `undefined`] |
| **bodySingFrameVolume** | [BodySingFrameVolume](BodySingFrameVolume.md) |  | |
| **coreVersion** | `string` |  | [Optional] [Defaults to `undefined`] |

### Return type

**Array<number>**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: `application/json`
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Successful Response |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## singerInfo

> SpeakerInfo singerInfo(speakerUuid, resourceFormat, coreVersion)

Singer Info

UUID で指定された歌えるキャラクターの情報を返します。  画像や音声はresource_formatで指定した形式で返されます。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { SingerInfoRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // string
    speakerUuid: speakerUuid_example,
    // 'base64' | 'url' (optional)
    resourceFormat: resourceFormat_example,
    // string (optional)
    coreVersion: coreVersion_example,
  } satisfies SingerInfoRequest;

  try {
    const data = await api.singerInfo(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **speakerUuid** | `string` |  | [Defaults to `undefined`] |
| **resourceFormat** | `base64`, `url` |  | [Optional] [Defaults to `&#39;base64&#39;`] [Enum: base64, url] |
| **coreVersion** | `string` |  | [Optional] [Defaults to `undefined`] |

### Return type

[**SpeakerInfo**](SpeakerInfo.md)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Successful Response |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## singers

> Array&lt;Speaker&gt; singers(coreVersion)

Singers

歌えるキャラクターの情報の一覧を返します。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { SingersRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // string (optional)
    coreVersion: coreVersion_example,
  } satisfies SingersRequest;

  try {
    const data = await api.singers(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **coreVersion** | `string` |  | [Optional] [Defaults to `undefined`] |

### Return type

[**Array&lt;Speaker&gt;**](Speaker.md)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Successful Response |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## speakerInfo

> SpeakerInfo speakerInfo(speakerUuid, resourceFormat, coreVersion)

Speaker Info

UUID で指定された喋れるキャラクターの情報を返します。  画像や音声はresource_formatで指定した形式で返されます。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { SpeakerInfoRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // string
    speakerUuid: speakerUuid_example,
    // 'base64' | 'url' (optional)
    resourceFormat: resourceFormat_example,
    // string (optional)
    coreVersion: coreVersion_example,
  } satisfies SpeakerInfoRequest;

  try {
    const data = await api.speakerInfo(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **speakerUuid** | `string` |  | [Defaults to `undefined`] |
| **resourceFormat** | `base64`, `url` |  | [Optional] [Defaults to `&#39;base64&#39;`] [Enum: base64, url] |
| **coreVersion** | `string` |  | [Optional] [Defaults to `undefined`] |

### Return type

[**SpeakerInfo**](SpeakerInfo.md)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Successful Response |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## speakers

> Array&lt;Speaker&gt; speakers(coreVersion)

Speakers

喋れるキャラクターの情報の一覧を返します。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { SpeakersRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // string (optional)
    coreVersion: coreVersion_example,
  } satisfies SpeakersRequest;

  try {
    const data = await api.speakers(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **coreVersion** | `string` |  | [Optional] [Defaults to `undefined`] |

### Return type

[**Array&lt;Speaker&gt;**](Speaker.md)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Successful Response |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## streamingSynthesis

> Blob streamingSynthesis(speaker, audioQuery, startOffset, segmentLength, enableInterrogativeUpspeak, coreVersion)

ストリーミングで音声合成する

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { StreamingSynthesisRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // number
    speaker: 56,
    // AudioQuery
    audioQuery: ...,
    // number | 音声の開始位置 (optional)
    startOffset: 8.14,
    // number | 一度に合成する音声の長さ (optional)
    segmentLength: 8.14,
    // boolean | 疑問系のテキストが与えられたら語尾を自動調整する (optional)
    enableInterrogativeUpspeak: true,
    // string (optional)
    coreVersion: coreVersion_example,
  } satisfies StreamingSynthesisRequest;

  try {
    const data = await api.streamingSynthesis(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **speaker** | `number` |  | [Defaults to `undefined`] |
| **audioQuery** | [AudioQuery](AudioQuery.md) |  | |
| **startOffset** | `number` | 音声の開始位置 | [Optional] [Defaults to `0`] |
| **segmentLength** | `number` | 一度に合成する音声の長さ | [Optional] [Defaults to `0.3`] |
| **enableInterrogativeUpspeak** | `boolean` | 疑問系のテキストが与えられたら語尾を自動調整する | [Optional] [Defaults to `true`] |
| **coreVersion** | `string` |  | [Optional] [Defaults to `undefined`] |

### Return type

**Blob**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: `application/json`
- **Accept**: `audio/wav`, `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Successful Response |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## supportedDevices

> SupportedDevicesInfo supportedDevices(coreVersion)

Supported Devices

対応デバイスの一覧を取得します。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { SupportedDevicesRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // string (optional)
    coreVersion: coreVersion_example,
  } satisfies SupportedDevicesRequest;

  try {
    const data = await api.supportedDevices(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **coreVersion** | `string` |  | [Optional] [Defaults to `undefined`] |

### Return type

[**SupportedDevicesInfo**](SupportedDevicesInfo.md)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Successful Response |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## synthesis

> Blob synthesis(speaker, audioQuery, enableInterrogativeUpspeak, coreVersion)

音声合成する

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { SynthesisRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // number
    speaker: 56,
    // AudioQuery
    audioQuery: ...,
    // boolean | 疑問系のテキストが与えられたら語尾を自動調整する (optional)
    enableInterrogativeUpspeak: true,
    // string (optional)
    coreVersion: coreVersion_example,
  } satisfies SynthesisRequest;

  try {
    const data = await api.synthesis(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **speaker** | `number` |  | [Defaults to `undefined`] |
| **audioQuery** | [AudioQuery](AudioQuery.md) |  | |
| **enableInterrogativeUpspeak** | `boolean` | 疑問系のテキストが与えられたら語尾を自動調整する | [Optional] [Defaults to `true`] |
| **coreVersion** | `string` |  | [Optional] [Defaults to `undefined`] |

### Return type

**Blob**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: `application/json`
- **Accept**: `audio/wav`, `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Successful Response |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## synthesisMorphing

> Blob synthesisMorphing(baseSpeaker, targetSpeaker, morphRate, audioQuery, enableInterrogativeUpspeak, coreVersion)

2種類のスタイルでモーフィングした音声を合成する

指定された2種類のスタイルで音声を合成、指定した割合でモーフィングした音声を得ます。  モーフィングの割合は&#x60;morph_rate&#x60;で指定でき、0.0でベースのスタイル、1.0でターゲットのスタイルに近づきます。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { SynthesisMorphingRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // number
    baseSpeaker: 56,
    // number
    targetSpeaker: 56,
    // number
    morphRate: 8.14,
    // AudioQuery
    audioQuery: ...,
    // boolean | 疑問系のテキストが与えられたら語尾を自動調整する (optional)
    enableInterrogativeUpspeak: true,
    // string (optional)
    coreVersion: coreVersion_example,
  } satisfies SynthesisMorphingRequest;

  try {
    const data = await api.synthesisMorphing(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **baseSpeaker** | `number` |  | [Defaults to `undefined`] |
| **targetSpeaker** | `number` |  | [Defaults to `undefined`] |
| **morphRate** | `number` |  | [Defaults to `undefined`] |
| **audioQuery** | [AudioQuery](AudioQuery.md) |  | |
| **enableInterrogativeUpspeak** | `boolean` | 疑問系のテキストが与えられたら語尾を自動調整する | [Optional] [Defaults to `true`] |
| **coreVersion** | `string` |  | [Optional] [Defaults to `undefined`] |

### Return type

**Blob**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: `application/json`
- **Accept**: `audio/wav`, `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Successful Response |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## uninstallLibrary

> uninstallLibrary(libraryUuid)

Uninstall Library

音声ライブラリをアンインストールします。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { UninstallLibraryRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // string | 音声ライブラリのID
    libraryUuid: libraryUuid_example,
  } satisfies UninstallLibraryRequest;

  try {
    const data = await api.uninstallLibrary(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **libraryUuid** | `string` | 音声ライブラリのID | [Defaults to `undefined`] |

### Return type

`void` (Empty response body)

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **204** | Successful Response |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## updatePreset

> number updatePreset(preset)

Update Preset

既存のプリセットを更新します。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { UpdatePresetRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // Preset
    preset: ...,
  } satisfies UpdatePresetRequest;

  try {
    const data = await api.updatePreset(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **preset** | [Preset](Preset.md) |  | |

### Return type

**number**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: `application/json`
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | 更新したプリセットのプリセットID |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## validateKana

> boolean validateKana(text)

テキストがAquesTalk 風記法に従っているか判定する

テキストがAquesTalk 風記法に従っているかどうかを判定します。  従っていない場合はエラーが返ります。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { ValidateKanaRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  const body = {
    // string | 判定する対象の文字列
    text: text_example,
  } satisfies ValidateKanaRequest;

  try {
    const data = await api.validateKana(body);
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters


| Name | Type | Description  | Notes |
|------------- | ------------- | ------------- | -------------|
| **text** | `string` | 判定する対象の文字列 | [Defaults to `undefined`] |

### Return type

**boolean**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Successful Response |  -  |
| **400** | テキストが不正です |  -  |
| **422** | Validation Error |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


## version

> string version()

Version

エンジンのバージョンを取得します。

### Example

```ts
import {
  Configuration,
  DefaultApi,
} from '';
import type { VersionRequest } from '';

async function example() {
  console.log("🚀 Testing  SDK...");
  const api = new DefaultApi();

  try {
    const data = await api.version();
    console.log(data);
  } catch (error) {
    console.error(error);
  }
}

// Run the test
example().catch(console.error);
```

### Parameters

This endpoint does not need any parameter.

### Return type

**string**

### Authorization

No authorization required

### HTTP request headers

- **Content-Type**: Not defined
- **Accept**: `application/json`


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
| **200** | Successful Response |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)

