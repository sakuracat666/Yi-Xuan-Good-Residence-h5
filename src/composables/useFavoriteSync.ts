import { ref } from 'vue'
import { getCollectItemList } from '@/api/favorites'
import type { CollectItemVo } from '@/api/favorites/types'

/**
 * @description 收藏状态同步组合式函数
 * 用于在找房界面同步收藏状态，确保界面刷新后收藏状态正确显示
 */
export function useFavoriteSync() {
  const loading = ref(false)
  const favoriteRoomIds = ref<number[]>([])

  /**
   * @description 获取所有已收藏房间的ID列表
   * @returns Promise<number[]> 已收藏房间ID数组
   */
  async function fetchAllFavoriteRoomIds(): Promise<number[]> {
    try {
      loading.value = true
      const allFavoriteIds: number[] = []
      let current = 1
      const size = 100 // 每页获取100条，确保能获取到所有收藏
      let hasMore = true

      while (hasMore) {
        console.log(`🔄 获取收藏列表第 ${current} 页...`)
        
        const response = await getCollectItemList(current, size, {})
        
        if (response && response.data && response.data.records) {
          const records: CollectItemVo[] = response.data.records
          
          // 提取房间ID
          const roomIds = records
            .filter(item => item.roomId) // 确保有roomId
            .map(item => Number(item.roomId))
          
          allFavoriteIds.push(...roomIds)
          
          console.log(`📊 第 ${current} 页获取到 ${roomIds.length} 个收藏房间`)
          
          // 检查是否还有更多数据
          hasMore = records.length === size && allFavoriteIds.length < (response.data.total || 0)
          current++
        } else {
          hasMore = false
        }
      }

      favoriteRoomIds.value = allFavoriteIds
      console.log(`✅ 总共获取到 ${allFavoriteIds.length} 个已收藏房间ID:`, allFavoriteIds)
      
      return allFavoriteIds
    } catch (error: any) {
      console.error('❌ 获取收藏房间ID列表失败:', error)
      
      // 静默处理错误，不影响页面正常使用
      favoriteRoomIds.value = []
      return []
    } finally {
      loading.value = false
    }
  }

  /**
   * @description 检查指定房间是否在收藏列表中
   * @param roomId 房间ID
   * @returns boolean 是否已收藏
   */
  function isRoomFavorited(roomId: number): boolean {
    return favoriteRoomIds.value.includes(roomId)
  }

  /**
   * @description 批量检查房间收藏状态
   * @param roomIds 房间ID数组
   * @returns Record<number, boolean> 房间收藏状态映射
   */
  function batchCheckRoomFavoriteStatus(roomIds: number[]): Record<number, boolean> {
    const statusMap: Record<number, boolean> = {}
    
    roomIds.forEach(roomId => {
      statusMap[roomId] = isRoomFavorited(roomId)
    })
    
    return statusMap
  }

  /**
   * @description 添加房间到收藏列表（本地缓存）
   * @param roomId 房间ID
   */
  function addToFavoriteCache(roomId: number) {
    if (!favoriteRoomIds.value.includes(roomId)) {
      favoriteRoomIds.value.push(roomId)
      console.log(`➕ 房间 ${roomId} 已添加到收藏缓存`)
    }
  }

  /**
   * @description 从收藏列表中移除房间（本地缓存）
   * @param roomId 房间ID
   */
  function removeFromFavoriteCache(roomId: number) {
    const index = favoriteRoomIds.value.indexOf(roomId)
    if (index > -1) {
      favoriteRoomIds.value.splice(index, 1)
      console.log(`➖ 房间 ${roomId} 已从收藏缓存中移除`)
    }
  }

  /**
   * @description 清空收藏缓存
   */
  function clearFavoriteCache() {
    favoriteRoomIds.value = []
    console.log('🗑️ 收藏缓存已清空')
  }

  return {
    loading,
    favoriteRoomIds,
    fetchAllFavoriteRoomIds,
    isRoomFavorited,
    batchCheckRoomFavoriteStatus,
    addToFavoriteCache,
    removeFromFavoriteCache,
    clearFavoriteCache
  }
}