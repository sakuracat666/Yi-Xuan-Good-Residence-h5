/**
 * 递归树结构，修改树结构的属性的key
 * @param data 树结构数据
 * @param key 要修改的key
 * @param value 要修改的key的值
 * @param childrenName 子节点的key名称
 * @param joinPropName 要拼接的key的名称
 */
export function recursionTree(
  data: any[],
  key: string,
  value: string,
  childrenName = "children",
  joinPropName?: string
) {
  data.forEach(item => {
    if (item[value]) {
      item[key] = item[value];
      delete item[value];
    }
    if (joinPropName) {
      item[key] = item[key] + "|" + item[joinPropName];
    }
    if (item[childrenName]) {
      recursionTree(item[childrenName], key, value, childrenName, joinPropName);
    }
  });
}

/**
 * @description 生成唯一的会话ID
 * @returns string 会话ID
 */
export function generateSessionId(): string {
  return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

/**
 * @description 从localStorage获取或创建新的会话ID
 * @returns string 会话ID
 */
export function getOrCreateSessionId(): string {
  const STORAGE_KEY = 'ai_session_id';
  let sessionId = localStorage.getItem(STORAGE_KEY);

  if (!sessionId) {
    sessionId = generateSessionId();
    localStorage.setItem(STORAGE_KEY, sessionId);
  }

  return sessionId;
}

/**
 * @description 清除当前会话ID（开始新对话时使用）
 */
export function clearSessionId(): void {
  const STORAGE_KEY = 'ai_session_id';
  localStorage.removeItem(STORAGE_KEY);
}
