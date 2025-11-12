# OrganizationsApi

All URIs are relative to *http://localhost*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**createOrganization**](#createorganization) | **POST** /api/organizations | |
|[**getOrganization**](#getorganization) | **GET** /api/organizations/{id} | |
|[**listOrganizations**](#listorganizations) | **GET** /api/organizations | |
|[**removeOrganization**](#removeorganization) | **DELETE** /api/organizations/{id} | |
|[**updateOrganization**](#updateorganization) | **PUT** /api/organizations/{id} | |

# **createOrganization**
> OrganizationDto createOrganization(createOrganizationDto)


### Example

```typescript
import {
    OrganizationsApi,
    Configuration,
    CreateOrganizationDto
} from './api';

const configuration = new Configuration();
const apiInstance = new OrganizationsApi(configuration);

let createOrganizationDto: CreateOrganizationDto; //

const { status, data } = await apiInstance.createOrganization(
    createOrganizationDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **createOrganizationDto** | **CreateOrganizationDto**|  | |


### Return type

**OrganizationDto**

### Authorization

[bearer](../README.md#bearer)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**201** |  |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getOrganization**
> OrganizationDto getOrganization()


### Example

```typescript
import {
    OrganizationsApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new OrganizationsApi(configuration);

let id: string; // (default to undefined)

const { status, data } = await apiInstance.getOrganization(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**string**] |  | defaults to undefined|


### Return type

**OrganizationDto**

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

# **listOrganizations**
> OrganizationListDto listOrganizations()


### Example

```typescript
import {
    OrganizationsApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new OrganizationsApi(configuration);

let whereActive: boolean; // (optional) (default to undefined)
let orderCreatedAt: 'asc' | 'desc'; // (optional) (default to undefined)
let orderName: 'asc' | 'desc'; // (optional) (default to undefined)
let skip: number; // (optional) (default to undefined)
let take: number; // (optional) (default to undefined)

const { status, data } = await apiInstance.listOrganizations(
    whereActive,
    orderCreatedAt,
    orderName,
    skip,
    take
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **whereActive** | [**boolean**] |  | (optional) defaults to undefined|
| **orderCreatedAt** | [**&#39;asc&#39; | &#39;desc&#39;**]**Array<&#39;asc&#39; &#124; &#39;desc&#39;>** |  | (optional) defaults to undefined|
| **orderName** | [**&#39;asc&#39; | &#39;desc&#39;**]**Array<&#39;asc&#39; &#124; &#39;desc&#39;>** |  | (optional) defaults to undefined|
| **skip** | [**number**] |  | (optional) defaults to undefined|
| **take** | [**number**] |  | (optional) defaults to undefined|


### Return type

**OrganizationListDto**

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

# **removeOrganization**
> removeOrganization()


### Example

```typescript
import {
    OrganizationsApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new OrganizationsApi(configuration);

let id: string; // (default to undefined)

const { status, data } = await apiInstance.removeOrganization(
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

# **updateOrganization**
> OrganizationDto updateOrganization(updateOrganizationDto)


### Example

```typescript
import {
    OrganizationsApi,
    Configuration,
    UpdateOrganizationDto
} from './api';

const configuration = new Configuration();
const apiInstance = new OrganizationsApi(configuration);

let id: string; // (default to undefined)
let updateOrganizationDto: UpdateOrganizationDto; //

const { status, data } = await apiInstance.updateOrganization(
    id,
    updateOrganizationDto
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **updateOrganizationDto** | **UpdateOrganizationDto**|  | |
| **id** | [**string**] |  | defaults to undefined|


### Return type

**OrganizationDto**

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

