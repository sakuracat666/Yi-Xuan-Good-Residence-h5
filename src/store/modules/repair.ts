import { defineStore } from "pinia";
import type {
  RepairSubmitPayload,
  RepairListItem,
  RepairDetail
} from "@/api/repair/types";
import {
  submitRepair,
  getRepairPage,
  getRepairDetail,
  cancelRepair
} from "@/api/repair";
import { RepairStatus } from "@/api/repair/types";
import type { PageResult } from "@/api/types";

export interface RepairStateInterface {
  repairList: RepairListItem[];
  currentRepair: RepairDetail | null;
  currentStatus: RepairStatus | null;
  currentPage: number;
  pageSize: number;
  total: number;
  loading: boolean;
  finished: boolean;
  refreshing: boolean;
}

export const useRepairStore = defineStore({
  id: "app-repair",
  state: (): RepairStateInterface => ({
    repairList: [],
    currentRepair: null,
    currentStatus: null,
    currentPage: 1,
    pageSize: 10,
    total: 0,
    loading: false,
    finished: false,
    refreshing: false
  }),
  getters: {
    // 根据状态筛选报修列表
    getRepairListByStatus: (state) => (status?: string) => {
      if (!status || status === 'all') {
        return state.repairList;
      }
      return state.repairList.filter(item => item.status === status);
    }
  },
  actions: {
    // 重置状态
    resetRepairState() {
      this.repairList = [];
      this.currentRepair = null;
      this.currentPage = 1;
      this.pageSize = 10;
      this.total = 0;
      this.loading = false;
      this.finished = false;
      this.refreshing = false;
    },

    // 提交报修
    async submitRepairAction(params: RepairSubmitPayload) {
      try {
        const { data } = await submitRepair(params);
        return data;
      } catch (error) {
        throw error;
      }
    },

    // 获取报修列表
    async getRepairListAction(params?: {
      status?: RepairStatus | string | null;
      isRefresh?: boolean;
    }) {
      try {
        const { status, isRefresh } = params || {};
        const hasStatusParam = params ? "status" in params : false;

        if (isRefresh) {
          this.refreshing = true;
          this.currentPage = 1;
          this.finished = false;
          this.repairList = [];
        } else {
          this.loading = true;
        }

        let normalizedStatus: RepairStatus | undefined;

        if (hasStatusParam) {
          if (status === null || status === undefined || status === "") {
            normalizedStatus = undefined;
            this.currentStatus = null;
          } else {
            normalizedStatus = Number(status) as RepairStatus;
            this.currentStatus = normalizedStatus;
          }
        } else if (this.currentStatus !== null) {
          normalizedStatus = this.currentStatus;
        }

        const queryParams = {
          current: this.currentPage,
          size: this.pageSize,
          status: normalizedStatus
        };

        const { data } = await getRepairPage(queryParams);

        const newRecords = data.records || [];

        if (isRefresh) {
          this.repairList = newRecords;
        } else {
          const mergedList = [...this.repairList];

          newRecords.forEach(record => {
            const existIndex = mergedList.findIndex(item => item.id === record.id);
            if (existIndex !== -1) {
              mergedList.splice(existIndex, 1, record);
            } else {
              mergedList.push(record);
            }
          });

          this.repairList = mergedList;
        }

        this.total = data.total || 0;
        this.currentPage++;

        this.finished = this.repairList.length >= this.total;

        return data;
      } catch (error) {
        console.error("获取报修列表失败:", error);
        throw error;
      } finally {
        this.loading = false;
        this.refreshing = false;
      }
    },

    // 获取报修详情
    async getRepairDetailAction(id: string | number) {
      try {
        const { data } = await getRepairDetail(id);
        this.currentRepair = data;
        return data;
      } catch (error) {
        throw error;
      }
    },

    // 撤销报修
    async cancelRepairAction(id: string | number) {
      try {
        const { data } = await cancelRepair(id);

        // 更新列表中的状态
        const index = this.repairList.findIndex(item => item.id === id);
        if (index !== -1) {
          this.repairList[index].status = RepairStatus.CANCELED;
        }

        // 更新当前详情中的状态
        if (this.currentRepair && this.currentRepair.id === id) {
          this.currentRepair.status = RepairStatus.CANCELED;
        }

        return data;
      } catch (error) {
        throw error;
      }
    },

    // 加载更多
    async loadMoreAction() {
      if (this.finished || this.loading || this.refreshing) return;

      this.loading = true;
      try {
        await this.getRepairListAction({
          status: this.currentStatus
        });
      } catch (error) {
        console.error("加载更多失败:", error);
      } finally {
        this.loading = false;
      }
    }
  },
  // 设置为true，缓存state
  persist: true
});
