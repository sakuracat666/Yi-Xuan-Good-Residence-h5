import { ref, reactive } from 'vue'
import { showToast } from 'vant'
import { getFavoriteList, getFavoriteStatistics, getCollectItemList, toggleCollect } from '@/api/favorites'
import { getRoomDetailById, getApartmentDetailById } from '@/api/search'
import type { Favorite, FavoriteInfoVo, FavoriteStatisticsVo, FavoriteType, CollectItemVo } from '@/api/favorites/types'
import type { RoomInterface, ApartmentInterface } from '@/api/search/types'
import type { ReqPage } from "@/api/types";

/**
 * @description 收藏功能组合式函数
 */
export function useFavorites() {
  const loading = ref(false);
  const favoriteList = ref<CollectItemVo[]>([]);
  const statistics = ref<any>(null);

  /**
   * @description 加载收藏统计信息
   */
  async function loadStatistics() {
    try {
      const { data } = await getFavoriteStatistics();
      statistics.value = data;
    } catch (error: any) {
      // 静默处理收藏统计失败，不影响页面正常使用
      console.warn("收藏统计暂时无法获取:", error?.message || error);
      // 设置默认统计值
      statistics.value = {
        totalCount: 0,
        roomCount: 0,
        apartmentCount: 0
      };
    }
  }

  /**
   * @description 获取房间详细信息
   * @param roomId 房间ID
   */
  async function getRoomInfo(roomId: number): Promise<RoomInterface | null> {
    try {
      const response = await getRoomDetailById(roomId)
      return response.data
    } catch (error) {
      console.error('获取房间信息失败:', error)
      return null
    }
  }

  /**
   * @description 获取公寓详细信息
   * @param apartmentId 公寓ID
   */
  async function getApartmentInfo(apartmentId: number): Promise<ApartmentInterface | null> {
    try {
      const response = await getApartmentDetailById(apartmentId)
      return response.data
    } catch (error) {
      console.error('获取公寓信息失败:', error)
      return null
    }
  }

  /**
   * @description 加载收藏列表
   * @param params 查询参数
   */
  async function loadFavoriteList(params: ReqPage & { targetType?: FavoriteType }) {
    try {
      loading.value = true
      const response = await getFavoriteList(params)
      const favorites = response.data.records || []

      // 获取详细信息并转换为FavoriteInfoVo格式
      const favoriteInfoList: FavoriteInfoVo[] = []

      for (const favorite of favorites) {
        let detailInfo = null

        if (favorite.targetType === 1) { // 房间
          detailInfo = await getRoomInfo(Number(favorite.targetId))
          if (detailInfo) {
            favoriteInfoList.push({
              id: favorite.id,
              userId: favorite.userId,
              targetId: favorite.targetId,
              targetType: favorite.targetType,
              roomInfo: detailInfo,
              apartmentInfo: undefined,
              createTime: favorite.createTime
            })
          }
        } else if (favorite.targetType === 2) { // 公寓
          detailInfo = await getApartmentInfo(Number(favorite.targetId))
          if (detailInfo) {
            favoriteInfoList.push({
              id: favorite.id,
              userId: favorite.userId,
              targetId: favorite.targetId,
              targetType: favorite.targetType,
              roomInfo: undefined,
              apartmentInfo: detailInfo,
              createTime: favorite.createTime
            })
          }
        }
      }

      favoriteList.value = favoriteInfoList
      return {
        records: favoriteInfoList,
        total: response.data.total,
        current: response.data.current,
        size: response.data.size,
        hasMore: favoriteInfoList.length < response.data.total
      }
    } catch (error: any) {
      console.error('获取收藏列表失败:', error)

      // 更精确的错误处理
      const isNetworkError = !error.response && (error.code === 'NETWORK_ERROR' || error.message?.includes('Network Error'))
      const isServerError = error.response && error.response.status >= 500
      const isClientError = error.response && error.response.status >= 400 && error.response.status < 500

      if (isNetworkError) {
        showToast('网络连接失败，请检查网络')
      } else if (isServerError) {
        showToast('服务器错误，请稍后重试')
      } else if (isClientError) {
        // 客户端错误（如401、403、404等）通常不需要显示错误提示
        console.warn('客户端请求错误，状态码:', error.response.status)
      } else {
        // 其他未知错误，记录但不显示提示
        console.warn('未知错误类型:', error)
      }

      return {
        records: [],
        total: 0,
        current: 1,
        size: 10,
        hasMore: false
      }
    } finally {
      loading.value = false
    }
  }

  /**
   * @description 加载收藏项列表（新接口，直接返回收藏房间详情）
   * @param params 查询参数
   */
  async function loadCollectItemList(params: ReqPage & any) {
    try {
      loading.value = true
      const { current, size, ...queryParams } = params
      const response = await getCollectItemList(current || 1, size || 10, queryParams)

      // 检查响应是否成功
      if (response && response.data) {
        const collectItems = response.data.records || []
        favoriteList.value = collectItems

        return {
          records: collectItems,
          total: response.data.total || 0,
          current: response.data.current || 1,
          size: response.data.size || 10,
          hasMore: collectItems.length < (response.data.total || 0)
        }
      } else {
        // 响应格式不正确，但不显示错误提示，可能是正常的空数据
        console.warn('收藏列表响应格式异常:', response)
        return {
          records: [],
          total: 0,
          current: 1,
          size: 10,
          hasMore: false
        }
      }
    } catch (error: any) {
      console.error('获取收藏列表失败:', error)

      // 更精确的错误处理
      const isNetworkError = !error.response && (error.code === 'NETWORK_ERROR' || error.message?.includes('Network Error'))
      const isServerError = error.response && error.response.status >= 500
      const isClientError = error.response && error.response.status >= 400 && error.response.status < 500

      if (isNetworkError) {
        showToast('网络连接失败，请检查网络')
      } else if (isServerError) {
        showToast('服务器错误，请稍后重试')
      } else if (isClientError) {
        // 客户端错误（如401、403、404等）通常不需要显示错误提示
        console.warn('客户端请求错误，状态码:', error.response.status)
      } else {
        // 其他未知错误，记录但不显示提示
        console.warn('未知错误类型:', error)
      }

      return {
        records: [],
        total: 0,
        current: 1,
        size: 10,
        hasMore: false
      }
    } finally {
      loading.value = false
    }
  }

  /**
   * @description 切换收藏状态
   * @param roomId 房间ID
   */
  async function toggleFavorite(roomId: number): Promise<boolean> {
    try {
      const { data } = await toggleCollect(roomId);
      const message = data ? '收藏成功' : '取消收藏成功';
      showToast(message);
      return data;
    } catch (error: any) {
      console.error('切换收藏状态失败:', error);
      showToast('操作失败，请稍后重试');
      throw error;
    }
  }

  return {
    loading,
    favoriteList,
    statistics,
    loadStatistics,
    loadFavoriteList,
    loadCollectItemList,
    toggleFavorite
  };
}