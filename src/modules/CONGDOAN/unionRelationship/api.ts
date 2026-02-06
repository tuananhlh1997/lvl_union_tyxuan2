import { axiosInstance } from '@/shared/axios'

export interface UnionRelationship {
  relationship_Name: string
  person_Relationship_Name: string
  birthDay: string
  is_Year_Of_Birth: boolean
  is_Work: boolean
  homie_ID: string
  relationship_STT: number
}

export const getUnionRelationshipApi = (personSerialKey: string) => {
  return axiosInstance.get<{ success: boolean; message: string; data: UnionRelationship[] }>(`/union/function/UnionRelationship/${personSerialKey}`)
}

export interface PersonRelationshipType {
  person_Relationship_ID: string
  person_Relationship_Name: string
}

export const getPersonRelationshipTypesApi = () => {
  return axiosInstance.get<{ success: boolean; message: string; data: PersonRelationshipType[] }>('/person/person/familyrelationship/TypePersonRelationship')
}

export const createUnionRelationshipApi = (data: {
  personSerialKey: string
  relationshipId: string
  relationshipName: string
  relationshipBirthday: string
  isYear: boolean
  homieId: string
  isWork: boolean
  createId: string
  relationshipSTT?: number
}) => {
  const payload = {
    personSerialKey: data.personSerialKey,
    relationshipId: data.relationshipId,
    relationshipName: data.relationshipName,
    relationshipBirthday: data.relationshipBirthday,
    onlyYear: data.isYear,
    numberRelationship: data.homieId,
    coLamViecTaiCty: data.isWork,
    createId: data.createId,
    userId: data.createId,
  }
  console.log('API payload:', payload)
  return axiosInstance.post<{ success: boolean; message: string }>('/union/function/UnionRelationship', payload)
}

export const updateUnionRelationshipApi = (data: {
  personSerialKey: string
  relationshipId: string
  relationshipName: string
  relationshipBirthday: string
  isYear: boolean
  homieId: string
  isWork: boolean
  createId: string
  relationshipSTT: number
}) => {
  const payload = {
    personSerialKey: data.personSerialKey,
    relationshipId: data.relationshipId,
    relationshipSTT: data.relationshipSTT,
    relationshipName: data.relationshipName,
    relationshipBirthday: data.relationshipBirthday,
    onlyYear: data.isYear,
    coLamViecTaiCty: data.isWork,
    numberRelationship: data.homieId,
    createId: data.createId,
    userId: data.createId,
  }
  console.log('API payload (update):', payload)
  return axiosInstance.put<{ success: boolean; message: string }>('/union/function/UnionRelationship', payload)
}

export const deleteUnionRelationshipApi = (personSerialKey: string, relationshipId: string, relationshipSTT: number) => {
  return axiosInstance.delete<{ success: boolean; message: string }>(`/union/function/UnionRelationship/${personSerialKey}/${relationshipId}/${relationshipSTT}`)
}
