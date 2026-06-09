export function getLabelByValue(
  arr: {
    label: string;
    value: string | number;
  }[],
  value: string | number
): string {
  const item = arr.find(item => item.value === value);
  return item ? item.label : "";
}

// 公寓的发布状态
export enum ApartmentReleaseStatus {
  NOT_RELEASED = 0,
  RELEASED = 1
}

// 公寓的发布状态
export const ApartmentReleaseStatusMap = [
  { label: "未发布", value: ApartmentReleaseStatus.NOT_RELEASED },
  { label: "已发布", value: ApartmentReleaseStatus.RELEASED }
];

// 房间的发布状态
export enum RoomReleaseStatus {
  NOT_RELEASED = 0,
  RELEASED = 1
}

export const RoomReleaseStatusMap = [
  { label: "未发布", value: RoomReleaseStatus.NOT_RELEASED },
  { label: "已发布", value: RoomReleaseStatus.RELEASED }
];

// 房间的入住状态
export enum RoomCheckInStatus {
  NOT_CHECK_IN = "未入住",
  CHECK_IN = "已入住"
}

export const RoomCheckInStatusMap = [
  { label: "未入住", value: RoomCheckInStatus.NOT_CHECK_IN },
  { label: "已入住", value: RoomCheckInStatus.CHECK_IN }
];

//type: '公寓' | '房间'
export enum BuildingType {
  APARTMENT = 1,
  ROOM = 2
}

export const BuildingTypeTypeMap = [
  { label: "公寓", value: BuildingType.APARTMENT },
  { label: "房间", value: BuildingType.ROOM }
];

// 预约状态,可用值:1,2,3,4
export enum AppointmentStatus {
  WAITING = 1,
  CANCELLED = 2,
  VIEWED = 3,
  EXPIRED = 4
}

export const AppointmentStatusMap = [
  { label: "待看房", value: AppointmentStatus.WAITING },
  { label: "已取消", value: AppointmentStatus.CANCELLED },
  { label: "已看房", value: AppointmentStatus.VIEWED },
  { label: "已过期", value: AppointmentStatus.EXPIRED }
];

// 	租约状态,可用值:1,2,3,4,5,6,7
export enum AgreementStatus {
  WAITING = 1,
  SIGNED = 2,
  CANCELLED = 3,
  EXPIRED = 4,
  TO_BE_CONFIRMED = 5,
  CONFIRMED = 6,
  RENEW_TO_BE_CONFIRMED = 7
}

export const AgreementStatusMap = [
  { label: "签约待确认", value: AgreementStatus.WAITING },
  { label: "已签约", value: AgreementStatus.SIGNED },
  { label: "已取消", value: AgreementStatus.CANCELLED },
  { label: "已到期", value: AgreementStatus.EXPIRED },
  { label: "退租待确认", value: AgreementStatus.TO_BE_CONFIRMED },
  { label: "已退租", value: AgreementStatus.CONFIRMED },
  { label: "续约待确认", value: AgreementStatus.RENEW_TO_BE_CONFIRMED }
];

// 租约来源,可用值:1,2
export enum AgreementSource {
  NEW = 1,
  RENEW = 2
}

export const AgreementSourceMap = [
  { label: "新签", value: AgreementSource.NEW },
  { label: "续约", value: AgreementSource.RENEW }
];

//	用户账号状态 "0": "禁用","1": "正常"
export enum UserStatus {
  DISABLED = 0,
  NORMAL = 1
}

export const UserStatusMap = [
  { label: "禁用", value: UserStatus.DISABLED },
  { label: "正常", value: UserStatus.NORMAL }
];

// 系统用户类型 "0": "管理员","1": "普通用户"
export enum SystemUserType {
  ADMIN = 0,
  NORMAL = 1
}

export const SystemUserTypeMap = [
  { label: "管理员", value: SystemUserType.ADMIN },
  { label: "普通用户", value: SystemUserType.NORMAL }
];

// 支付状态枚举
// PaymentStatus 枚举用于在前端展示与判断支付订单当前所处的状态
export enum PaymentStatus {
  WAITING = 0,
  SUCCESS = 1,
  CLOSED = 2,
  REFUNDED = 3
}

export const PaymentStatusMap = [
  { label: "待支付", value: PaymentStatus.WAITING },
  { label: "已支付", value: PaymentStatus.SUCCESS },
  { label: "已关闭", value: PaymentStatus.CLOSED },
  { label: "已退款", value: PaymentStatus.REFUNDED }
];

// 支付方式组合枚举
export enum PayMethodCombination {
  NOT_SELECTED = 0,
  ALIPAY_ONLY = 1,
  WECHAT_ONLY = 2,
  MIXED = 3
}

export const PayMethodCombinationMap = [
  { label: "未选择", value: PayMethodCombination.NOT_SELECTED },
  { label: "纯支付宝", value: PayMethodCombination.ALIPAY_ONLY },
  { label: "纯微信", value: PayMethodCombination.WECHAT_ONLY },
  { label: "混合支付", value: PayMethodCombination.MIXED }
];

// 退款状态枚举
export enum RefundStatus {
  PROCESSING = 0,
  SUCCESS = 1,
  FAILED = 2
}

export const RefundStatusMap = [
  { label: "处理中", value: RefundStatus.PROCESSING },
  { label: "退款成功", value: RefundStatus.SUCCESS },
  { label: "退款失败", value: RefundStatus.FAILED }
];

// 账单状态枚举
export enum BillStatus {
  WAITING = 0,
  PAID = 1,
  OVERDUE = 2,
  CANCELED = 3
}

export const BillStatusMap = [
  { label: "待支付", value: BillStatus.WAITING },
  { label: "已支付", value: BillStatus.PAID },
  { label: "已逾期", value: BillStatus.OVERDUE },
  { label: "已取消", value: BillStatus.CANCELED }
];

// 系统用户状态  "0": "禁用","1": "正常"
export enum SystemUserStatus {
  DISABLED = 0,
  NORMAL = 1
}

export const SystemUserStatusMap = [
  { label: "禁用", value: SystemUserStatus.DISABLED },
  { label: "正常", value: SystemUserStatus.NORMAL }
];
//搜索排序
export enum SearchOrderType {
  DESC = "desc",
  ASC = "asc"
}
export const SearchOrderTypeMap = [
  // 降序
  { label: "高价优先", value: SearchOrderType.DESC },
  // 升序
  { label: "低价优先", value: SearchOrderType.ASC }
];
