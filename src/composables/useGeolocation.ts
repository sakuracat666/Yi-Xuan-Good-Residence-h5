import { ref, onMounted } from 'vue'
import { showToast } from 'vant'

/**
 * 用户位置信息接口
 */
export interface UserLocation {
  /** 纬度 */
  latitude: number
  /** 经度 */
  longitude: number
  /** 详细地址（通过逆地理编码获取） */
  address?: string
  /** 省份 */
  province?: string
  /** 城市 */
  city?: string
  /** 区县 */
  district?: string
  /** 定位精度（米） */
  accuracy?: number
  /** 定位时间戳 */
  timestamp?: number
}

/**
 * 位置获取状态
 */
export type LocationStatus = 'idle' | 'loading' | 'success' | 'error' | 'denied'

/**
 * @description 浏览器地理位置获取组合式函数
 * 支持 Chrome、Edge、Firefox 等现代浏览器
 * @returns 位置信息和相关方法
 */
export function useGeolocation() {
  // 位置信息
  const location = ref<UserLocation | null>(null)
  // 获取状态
  const status = ref<LocationStatus>('idle')
  // 错误信息
  const errorMessage = ref<string>('')
  // 是否支持地理位置API
  const isSupported = ref(!!navigator.geolocation)

  /**
   * @description 获取用户当前位置
   * @param showTip 是否显示提示信息
   * @returns Promise<UserLocation | null>
   */
  const getLocation = async (showTip = true): Promise<UserLocation | null> => {
    // 检查浏览器是否支持地理位置API
    if (!navigator.geolocation) {
      status.value = 'error'
      errorMessage.value = '您的浏览器不支持地理位置功能'
      if (showTip) {
        showToast('您的浏览器不支持地理位置功能')
      }
      return null
    }

    // 检查是否在安全上下文中（HTTPS或localhost）
    // 非安全上下文下，浏览器会拒绝定位请求
    if (typeof window !== 'undefined' && window.isSecureContext === false) {
      status.value = 'error'
      errorMessage.value = '定位功能需要HTTPS环境'
      if (showTip) {
        showToast('定位功能需要HTTPS环境，请联系管理员')
      }
      console.warn('Geolocation API 需要在安全上下文(HTTPS)中使用')
      return null
    }

    status.value = 'loading'
    errorMessage.value = ''

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude, accuracy } = position.coords

          // 基础位置信息
          const locationData: UserLocation = {
            latitude,
            longitude,
            accuracy,
            timestamp: position.timestamp
          }

          // 尝试通过逆地理编码获取详细地址
          try {
            const addressInfo = await reverseGeocode(latitude, longitude)
            if (addressInfo) {
              locationData.address = addressInfo.address
              locationData.province = addressInfo.province
              locationData.city = addressInfo.city
              locationData.district = addressInfo.district
            }
          } catch (e) {
            console.warn('逆地理编码失败:', e)
          }

          location.value = locationData
          status.value = 'success'

          // 存储到本地，方便后续使用
          saveLocationToStorage(locationData)

          if (showTip && locationData.city) {
            showToast(`已定位到: ${locationData.city}${locationData.district || ''}`)
          }

          resolve(locationData)
        },
        (error) => {
          handleLocationError(error, showTip)
          resolve(null)
        },
        {
          // 定位选项
          enableHighAccuracy: true, // 高精度定位
          timeout: 10000, // 超时时间10秒
          maximumAge: 300000 // 缓存5分钟
        }
      )
    })
  }

  /**
   * @description 处理定位错误
   * @param error GeolocationPositionError
   * @param showTip 是否显示提示
   */
  const handleLocationError = (error: GeolocationPositionError, showTip: boolean) => {
    let message = ''

    switch (error.code) {
      case error.PERMISSION_DENIED:
        status.value = 'denied'
        message = '您已拒绝位置授权，部分功能可能受限'
        break
      case error.POSITION_UNAVAILABLE:
        status.value = 'error'
        message = '无法获取位置信息，请检查网络连接'
        break
      case error.TIMEOUT:
        status.value = 'error'
        message = '获取位置超时，请重试'
        break
      default:
        status.value = 'error'
        message = '获取位置失败，请重试'
    }

    errorMessage.value = message
    console.warn('定位失败:', error.message)

    if (showTip) {
      showToast(message)
    }
  }

  /**
   * @description 逆地理编码 - 将经纬度转换为地址信息
   * 优先使用高德地图API（国内稳定），失败后回退到Nominatim
   * @param latitude 纬度
   * @param longitude 经度
   * @returns 地址信息
   */
  const reverseGeocode = async (latitude: number, longitude: number): Promise<{
    address: string
    province: string
    city: string
    district: string
  } | null> => {
    // 先尝试高德地图API（国内访问稳定）
    try {
      const amapResult = await reverseGeocodeAmap(latitude, longitude)
      if (amapResult) {
        return amapResult
      }
    } catch (e) {
      console.warn('高德逆地理编码失败，尝试备用方案:', e)
    }

    // 备用方案：Nominatim API
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1&accept-language=zh-CN`,
        {
          headers: {
            'User-Agent': 'RentHouseApp/1.0'
          }
        }
      )

      if (!response.ok) {
        throw new Error('逆地理编码请求失败')
      }

      const data = await response.json()

      if (data && data.address) {
        const addr = data.address
        return {
          address: data.display_name || '',
          province: addr.state || addr.province || '',
          city: addr.city || addr.town || addr.county || '',
          district: addr.suburb || addr.district || addr.neighbourhood || ''
        }
      }

      return null
    } catch (e) {
      console.warn('Nominatim逆地理编码失败:', e)
      return null
    }
  }

  /**
   * @description 使用高德地图API进行逆地理编码（国内访问稳定）
   * 注意：生产环境需要申请高德地图Web服务API Key
   * @param latitude 纬度
   * @param longitude 经度
   * @returns 地址信息
   */
  const reverseGeocodeAmap = async (latitude: number, longitude: number): Promise<{
    address: string
    province: string
    city: string
    district: string
  } | null> => {
    // 高德地图Web服务API Key（需要在高德开放平台申请"Web服务"类型的Key）
    // 注意：必须是"Web服务"类型，不是"Web端(JS API)"类型
    // 免费额度：每日5000次
    // TODO: 请替换为你的Web服务类型Key
    const AMAP_KEY = '07cbb4c1bae3ac93bd39b434df06f38c'

    // 如果没有配置高德Key，直接返回null使用备用方案
    if (AMAP_KEY === null || AMAP_KEY === '') {
      return null
    }

    try {
      // 高德坐标格式：经度,纬度
      const locationStr = `${longitude},${latitude}`
      const url = `https://restapi.amap.com/v3/geocode/regeo?key=${AMAP_KEY}&location=${locationStr}&extensions=base`
      console.log('高德逆地理编码请求URL:', url)

      const response = await fetch(url)

      if (!response.ok) {
        throw new Error('高德逆地理编码请求失败')
      }

      const data = await response.json()
      console.log('高德逆地理编码响应:', data)

      // 检查API返回状态
      if (data.status === '0') {
        console.error('高德API错误:', data.info, data.infocode)
        return null
      }

      if (data.status === '1' && data.regeocode) {
        const regeo = data.regeocode
        const addressComponent = regeo.addressComponent || {}

        // 高德API中city可能是空数组[]或空字符串，需要特殊处理
        let city = addressComponent.city
        if (!city || city === '[]' || city === '' || (Array.isArray(city) && city.length === 0)) {
          city = addressComponent.province || ''
        }

        // district也可能是空数组
        let district = addressComponent.district
        if (!district || district === '[]' || (Array.isArray(district) && district.length === 0)) {
          district = ''
        }

        const result = {
          address: regeo.formatted_address || '',
          province: addressComponent.province || '',
          city: city,
          district: district
        }
        console.log('高德逆地理编码结果:', result)
        return result
      }

      console.warn('高德逆地理编码返回异常:', data)
      return null
    } catch (e) {
      console.warn('高德逆地理编码失败:', e)
      return null
    }
  }

  /**
   * @description 保存位置信息到本地存储
   * @param locationData 位置信息
   */
  const saveLocationToStorage = (locationData: UserLocation) => {
    try {
      localStorage.setItem('user_location', JSON.stringify(locationData))
    } catch (e) {
      console.warn('保存位置信息失败:', e)
    }
  }

  /**
   * @description 从本地存储获取位置信息
   * @returns 位置信息或null
   */
  const getLocationFromStorage = (): UserLocation | null => {
    try {
      const stored = localStorage.getItem('user_location')
      if (stored) {
        const data = JSON.parse(stored) as UserLocation
        // 检查是否过期（30分钟）
        if (data.timestamp && Date.now() - data.timestamp < 30 * 60 * 1000) {
          return data
        }
      }
    } catch (e) {
      console.warn('读取位置信息失败:', e)
    }
    return null
  }

  /**
   * @description 获取位置信息（优先从缓存获取）
   * @param forceRefresh 是否强制刷新
   * @param showTip 是否显示提示
   * @returns Promise<UserLocation | null>
   */
  const getLocationWithCache = async (forceRefresh = false, showTip = true): Promise<UserLocation | null> => {
    // 如果不强制刷新，先尝试从缓存获取
    if (!forceRefresh) {
      const cached = getLocationFromStorage()
      if (cached) {
        location.value = cached
        status.value = 'success'
        return cached
      }
    }

    // 缓存不存在或已过期，重新获取
    return getLocation(showTip)
  }

  /**
   * @description 清除位置信息
   */
  const clearLocation = () => {
    location.value = null
    status.value = 'idle'
    errorMessage.value = ''
    try {
      localStorage.removeItem('user_location')
    } catch (e) {
      console.warn('清除位置信息失败:', e)
    }
  }

  /**
   * @description 格式化位置信息为字符串
   * @returns 格式化后的位置字符串
   */
  const getLocationString = (): string => {
    if (!location.value) {
      return ''
    }

    const { province, city, district, address } = location.value

    // 优先返回详细地址
    if (address) {
      return address
    }

    // 返回省市区组合
    const parts = [province, city, district].filter(Boolean)
    return parts.join('')
  }

  /**
   * @description 获取简短的位置描述（用于AI提示）
   * @returns 简短位置描述
   */
  const getShortLocationDesc = (): string => {
    if (!location.value) {
      return ''
    }

    const { province, city, district } = location.value

    if (city && district) {
      return `${city}${district}`
    }

    if (city) {
      return city
    }

    if (province) {
      return province
    }

    return ''
  }

  return {
    // 状态
    location,
    status,
    errorMessage,
    isSupported,
    // 方法
    getLocation,
    getLocationWithCache,
    getLocationFromStorage,
    clearLocation,
    getLocationString,
    getShortLocationDesc
  }
}
