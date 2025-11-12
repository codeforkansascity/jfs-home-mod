# ApplicationsApi

All URIs are relative to *http://localhost*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**createApplication**](#createapplication) | **POST** /api/applications | |
|[**getApplication**](#getapplication) | **GET** /api/applications/{id} | |
|[**listApplications**](#listapplications) | **GET** /api/applications | |
|[**rematchApplication**](#rematchapplication) | **POST** /api/applications/{id}/rematch | |
|[**removeApplication**](#removeapplication) | **DELETE** /api/applications/{id} | |
|[**updateApplication**](#updateapplication) | **PATCH** /api/applications/{id} | |

# **createApplication**
> ApplicationDto createApplication(createApplicationDto)


### Example

```typescript
import {
    ApplicationsApi,
    Configuration,
    CreateApplicationDto
} from './api';

const configuration = new Configuration();
const apiInstance = new ApplicationsApi(configuration);

let createApplicationDto: CreateApplicationDto; //

const { status, data } = await apiInstance.createApplication(
    createApplicationDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **createApplicationDto** | **CreateApplicationDto**|  | |


### Return type

**ApplicationDto**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**201** |  |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getApplication**
> ApplicationDto getApplication()


### Example

```typescript
import {
    ApplicationsApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new ApplicationsApi(configuration);

let id: string; // (default to undefined)

const { status, data } = await apiInstance.getApplication(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**string**] |  | defaults to undefined|


### Return type

**ApplicationDto**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** |  |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **listApplications**
> ApplicationListDto listApplications()


### Example

```typescript
import {
    ApplicationsApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new ApplicationsApi(configuration);

let whereStatus: 'submitted' | 'under_review' | 'matched' | 'contacted' | 'completed'; // (optional) (default to undefined)
let orderSubmittedAt: 'asc' | 'desc'; // (optional) (default to undefined)
let orderCreatedAt: 'asc' | 'desc'; // (optional) (default to undefined)
let skip: number; // (optional) (default to undefined)
let take: number; // (optional) (default to undefined)

const { status, data } = await apiInstance.listApplications(
    whereStatus,
    orderSubmittedAt,
    orderCreatedAt,
    skip,
    take
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **whereStatus** | [**&#39;submitted&#39; | &#39;under_review&#39; | &#39;matched&#39; | &#39;contacted&#39; | &#39;completed&#39;**]**Array<&#39;submitted&#39; &#124; &#39;under_review&#39; &#124; &#39;matched&#39; &#124; &#39;contacted&#39; &#124; &#39;completed&#39;>** |  | (optional) defaults to undefined|
| **orderSubmittedAt** | [**&#39;asc&#39; | &#39;desc&#39;**]**Array<&#39;asc&#39; &#124; &#39;desc&#39;>** |  | (optional) defaults to undefined|
| **orderCreatedAt** | [**&#39;asc&#39; | &#39;desc&#39;**]**Array<&#39;asc&#39; &#124; &#39;desc&#39;>** |  | (optional) defaults to undefined|
| **skip** | [**number**] |  | (optional) defaults to undefined|
| **take** | [**number**] |  | (optional) defaults to undefined|


### Return type

**ApplicationListDto**

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** |  |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **rematchApplication**
> ApplicationDto rematchApplication()


### Example

```typescript
import {
    ApplicationsApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new ApplicationsApi(configuration);

let id: string; // (default to undefined)

const { status, data } = await apiInstance.rematchApplication(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**string**] |  | defaults to undefined|


### Return type

**ApplicationDto**

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** |  |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **removeApplication**
> removeApplication()


### Example

```typescript
import {
    ApplicationsApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new ApplicationsApi(configuration);

let id: string; // (default to undefined)

const { status, data } = await apiInstance.removeApplication(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**string**] |  | defaults to undefined|


### Return type

void (empty response body)

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: Not defined


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** |  |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **updateApplication**
> ApplicationDto updateApplication(updateApplicationDto)


### Example

```typescript
import {
    ApplicationsApi,
    Configuration,
    UpdateApplicationDto
} from './api';

const configuration = new Configuration();
const apiInstance = new ApplicationsApi(configuration);

let id: string; // (default to undefined)
let updateApplicationDto: UpdateApplicationDto; //

const { status, data } = await apiInstance.updateApplication(
    id,
    updateApplicationDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **updateApplicationDto** | **UpdateApplicationDto**|  | |
| **id** | [**string**] |  | defaults to undefined|


### Return type

**ApplicationDto**

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** |  |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

