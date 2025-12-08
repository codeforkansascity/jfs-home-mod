# CreateOrganizationDto


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**name** | **string** |  | [default to undefined]
**description** | **string** |  | [default to undefined]
**logoUrl** | **string** |  | [optional] [default to undefined]
**email** | **string** |  | [default to undefined]
**phone** | **string** |  | [default to undefined]
**website** | **string** |  | [optional] [default to undefined]
**isActive** | **boolean** |  | [optional] [default to undefined]
**serviceTypes** | **Array&lt;string&gt;** |  | [optional] [default to undefined]
**maxIncome** | **number** |  | [optional] [default to undefined]
**serviceArea** | **string** |  | [optional] [default to undefined]

## Example

```typescript
import { CreateOrganizationDto } from './api';

const instance: CreateOrganizationDto = {
    name,
    description,
    logoUrl,
    email,
    phone,
    website,
    isActive,
    serviceTypes,
    maxIncome,
    serviceArea,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
