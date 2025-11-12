# CreateApplicationDto


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**firstName** | **string** |  | [default to undefined]
**lastName** | **string** |  | [default to undefined]
**phone** | **string** |  | [default to undefined]
**email** | **string** |  | [default to undefined]
**repairDescription** | **string** |  | [default to undefined]
**homeOwnership** | **string** |  | [default to undefined]
**annualIncome** | **number** |  | [default to undefined]
**householdCount** | **number** |  | [default to undefined]
**householdMembers** | [**Array&lt;CreateHouseholdMemberDto&gt;**](CreateHouseholdMemberDto.md) |  | [optional] [default to undefined]
**street** | **string** |  | [default to undefined]
**addressLine2** | **string** |  | [optional] [default to undefined]
**city** | **string** |  | [default to undefined]
**state** | **string** |  | [default to undefined]
**zip** | **string** |  | [default to undefined]

## Example

```typescript
import { CreateApplicationDto } from './api';

const instance: CreateApplicationDto = {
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
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
