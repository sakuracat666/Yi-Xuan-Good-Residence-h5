// 报修提交参数
export interface RepairSubmitPayload {
  roomId: number;
  title: string;
  description: string;
  priority?: RepairPriority;
  appointmentTime?: string;
  contactPhone?: string;
  attachmentUrls?: string[];
}

// 报修列表项
export interface RepairListItem {
  id: number;
  roomNumber: string;
  title: string;
  priority: RepairPriority;
  status: RepairStatus;
  createTime: string;
  appointmentTime?: string;
}

// 报修项
export interface RepairItem {
  id: number;
  roomNumber: string;
  title: string;
  priority: RepairPriority;
  status: RepairStatus;
  createTime: string;
  latestProgress?: string;
}

// 报修详情
export interface RepairDetail {
  id: number;
  roomNumber: string;
  title: string;
  description: string;
  priority: RepairPriority;
  status: RepairStatus;
  appointmentTime?: string;
  contactPhone?: string;
  finishTime?: string;
  remark?: string;
  createTime: string;
  attachments: RepairAttachment[];
  progresses: RepairProgress[];
}

// 报修附件
export interface RepairAttachment {
  url: string;
  type: string;
}

// 报修进度
export interface RepairProgress {
  status: RepairStatus;
  content: string;
  operatorRole: string;
  createTime: string;
}

// 报修状态枚举
export enum RepairStatus {
  PENDING = 1,    // 待处理
  IN_PROGRESS = 2, // 处理中
  COMPLETED = 3,  // 已完成
  CANCELED = 4    // 已取消
}

// 报修优先级枚举
export enum RepairPriority {
  LOW = 1,    // 低
  MEDIUM = 2, // 中
  HIGH = 3    // 高
}

// 报修状态映射
export const RepairStatusMap = [
  { label: "待处理", value: RepairStatus.PENDING },
  { label: "处理中", value: RepairStatus.IN_PROGRESS },
  { label: "已完成", value: RepairStatus.COMPLETED },
  { label: "已取消", value: RepairStatus.CANCELED }
];

// 报修优先级映射
export const RepairPriorityMap = [
  { label: "低", value: RepairPriority.LOW },
  { label: "中", value: RepairPriority.MEDIUM },
  { label: "高", value: RepairPriority.HIGH }
];

// 房间信息
export interface RepairRoomInfo {
  roomId: number;
  roomNumber: string;
  apartmentName: string;
}