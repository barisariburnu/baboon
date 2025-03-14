export const IntensityEnum = {
  LOW: "DÜŞÜK",
  MEDIUM: "ORTA",
  HIGH: "YÜKSEK",
} as const;

export const TrainingTypeEnum = {
  TECHNICAL: "TEKNİK",
  TACTICAL: "TAKTIK",
  PHYSICAL: "FIZİKSEL",
  MATCH: "MAC",
  RECOVERY: "TOPARLANMA",
  MIXED: "KARMA",
} as const;

export type IntensityEnumType = keyof typeof IntensityEnum;
export type TrainingTypeEnumType = keyof typeof TrainingTypeEnum;

export const Permissions = {
  CREATE_ORGANIZATION: "CREATE_ORGANIZATION",
  DELETE_ORGANIZATION: "DELETE_ORGANIZATION",
  EDIT_ORGANIZATION: "EDIT_ORGANIZATION",
  MANAGE_ORGANIZATION_SETTINGS: "MANAGE_ORGANIZATION_SETTINGS",
  ADD_MEMBER: "ADD_MEMBER",
  CHANGE_MEMBER_ROLE: "CHANGE_MEMBER_ROLE",
  REMOVE_MEMBER: "REMOVE_MEMBER",
  CREATE_TEAM: "CREATE_TEAM",
  EDIT_TEAM: "EDIT_TEAM",
  DELETE_TEAM: "DELETE_TEAM",
  CREATE_TRAINING: "CREATE_TRAINING",
  EDIT_TRAINING: "EDIT_TRAINING",
  DELETE_TRAINING: "DELETE_TRAINING",
  VIEW_ONLY: "VIEW_ONLY",
} as const;

export type PermissionType = keyof typeof Permissions;
