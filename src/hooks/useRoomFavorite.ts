import { ref, reactive } from 'vue'
import { showToast } from 'vant'
import { toggleCollect, batchCheckFavoriteStatus as apiBatchCheckFavoriteStatus } from '@/api/favorites'

/**
 * @description 房间收藏功能Hook
 */
export function useRoomFavorite() {
  const loading = ref(false)
  const batchLoading = ref(false)

  // 收藏状态缓存
  const favoriteStatusCache = reactive<Record<number, boolean>>({})

  /**
   * @description 切换房间收藏状态
   * @param roomId 房间ID
   * @returns Promise<boolean> 新的收藏状态
   */
  async function toggleFavorite(roomId: number): Promise<boolean> {
    try {
      loading.value = true
      const { data } = await toggleCollect(roomId)
      const message = data ? '收藏成功' : '取消收藏成功'
      showToast(message)

      // 更新本地缓存
      favoriteStatusCache[roomId] = data

      return data
    } catch (error: any) {
      console.error('切换收藏状态失败:', error)
      showToast('操作失败，请稍后重试')
      throw error
    } finally {
      loading.value = false
    }
  }

  /**
   * @description 批量检查房间收藏状态
   * @param roomIds 房间ID数组
   * @returns Promise<Record<number, boolean>> 收藏状态映射
   */
  async function batchCheckFavoriteStatus(roomIds: number[]): Promise<Record<number, boolean>> {
    if (!roomIds || roomIds.length === 0) {
      return {}
    }

    try {
      batchLoading.value = true

      // 总是检查所有房间的收藏状态，确保获取最新状态
      const uncachedRoomIds = roomIds

      // 注释掉缓存检查逻辑，总是从服务器获取最新状态
      // const uncachedRoomIds = roomIds.filter(id => !(id in favoriteStatusCache))

      // if (uncachedRoomIds.length === 0) {
      //   // 如果所有状态都已缓存，直接返回缓存结果
      //   const result: Record<number, boolean> = {}
      //   roomIds.forEach(id => {
      //     result[id] = favoriteStatusCache[id] || false
      //   })
      //   return result
      // }

      console.log('🚀 批量检查收藏状态请求，房间IDs:', uncachedRoomIds)

      const response = await apiBatchCheckFavoriteStatus(uncachedRoomIds)
      console.log('📡 API响应完整数据:', response)

      const { data } = response
      console.log('📊 批量检查收藏状态响应数据:', data)
      console.log('📊 数据类型:', typeof data)

      // 更新缓存
      if (data && typeof data === 'object') {
        console.log('🔄 开始更新缓存...')
        // 清除旧的缓存状态
        Object.keys(favoriteStatusCache).forEach(key => {
          delete favoriteStatusCache[Number(key)]
        })

        // 更新新的缓存状态
        Object.entries(data).forEach(([roomId, isCollected]) => {
          const id = Number(roomId)
          const status = Boolean(isCollected)
          console.log(`🔄 缓存房间 ${id} 收藏状态: ${status}`)
          favoriteStatusCache[id] = status
        })
        console.log('✅ 缓存更新完成:', { ...favoriteStatusCache })
      } else {
        console.warn('⚠️ API返回数据格式异常:', data)
      }

      // 为未返回状态的房间设置默认值
      uncachedRoomIds.forEach(roomId => {
        if (!(roomId in favoriteStatusCache)) {
          favoriteStatusCache[roomId] = false
        }
      })

      // 返回所有请求房间的状态
      const result: Record<number, boolean> = {}
      roomIds.forEach(id => {
        result[id] = favoriteStatusCache[id] || false
      })

      return result
    } catch (error: any) {
      console.error('批量检查收藏状态失败:', error)

      // 不显示错误提示，静默处理
      // showToast('加载收藏状态失败')

      // 为所有房间设置默认状态
      const result: Record<number, boolean> = {}
      roomIds.forEach(id => {
        result[id] = favoriteStatusCache[id] || false
        // 如果缓存中没有，设置为false
        if (!(id in favoriteStatusCache)) {
          favoriteStatusCache[id] = false
        }
      })
      return result
    } finally {
      batchLoading.value = false
    }
  }

  /**
   * @description 获取单个房间的收藏状态
   * @param roomId 房间ID
   * @returns boolean 收藏状态
   */
  function getFavoriteStatus(roomId: number): boolean {
    return favoriteStatusCache[roomId] || false
  }

  /**
   * @description 清除收藏状态缓存
   */
  function clearFavoriteCache() {
    Object.keys(favoriteStatusCache).forEach(key => {
      delete favoriteStatusCache[Number(key)]
    })
  }

  return {
    loading,
    batchLoading,
    favoriteStatusCache,
    toggleFavorite,
    batchCheckFavoriteStatus,
    getFavoriteStatus,
    clearFavoriteCache
  }
}