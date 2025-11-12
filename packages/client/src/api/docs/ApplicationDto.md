# ApplicationDto


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** |  | [default to undefined]
**createdAt** | **string** |  | [default to undefined]
**updatedAt** | **string** |  | [default to undefined]
**firstName** | **string** |  | [default to undefined]
**lastName** | **string** |  | [default to undefined]
**phone** | **string** |  | [default to undefined]
**email** | **string** |  | [default to undefined]
**repairDescription** | **string** |  | [default to undefined]
**homeOwnership** | **string** |  | [default to undefined]
**annualIncome** | **number** |  | [default to undefined]
**householdCount** | **number** |  | [default to undefined]
**householdMembers** | [**Array&lt;HouseholdMemberDto&gt;**](HouseholdMemberDto.md) |  | [optional] [default to undefined]
**street** | **string** |  | [default to undefined]
**addressLine2** | **string** |  | [optional] [default to undefined]
**city** | **string** |  | [default to undefined]
**state** | **string** |  | [default to undefined]
**zip** | **string** |  | [default to undefined]
**status** | **string** |  | [default to undefined]
**organizations** | [**Array&lt;OrganizationDto&gt;**](OrganizationDto.md) |  | [optional] [default to undefined]
**submittedAt** | **string** |  | [optional] [default to undefined]
**submittedIp** | **string** |  | [optional] [default to undefined]

## Example

```typescript
import { ApplicationDto } from './api';

const instance: ApplicationDto = {
    id,
    createdAt,
    updatedAt,
    firstName,
    lastName,
    phone,
    email,
    repairDescription,
    homeOwnership,
    annualIncome,
    householdCount,
    householdMembers,
    street,
    addressLine2,
    city,
    state,
    zip,
    status,
    organizations,
    submittedAt,
    submittedIp,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
