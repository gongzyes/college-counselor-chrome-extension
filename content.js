/**
 * 内容脚本 - 处理页面交互和通知显示
 */

// 监听来自background的通知消息
window.addEventListener('message', (event) => {
  if (event.source !== window) return;
  
  if (event.data.type === 'COUNSELOR_ASSISTANT_NOTIFICATION') {
    showPageNotification(event.data.message, event.data.notificationType);
  }
});

// 在页面上显示通知
function showPageNotification(message, type = 'info') {
  // 移除已存在的通知
  const existingNotification = document.getElementById('counselor-assistant-notification');
  if (existingNotification) {
    existingNotification.remove();
  }
  
  // 创建通知元素
  const notification = document.createElement('div');
  notification.id = 'counselor-assistant-notification';
  notification.className = `ca-notification ca-notification-${type}`;
  
  // 根据类型设置图标
  let icon = '';
  switch (type) {
    case 'success':
      icon = '✓';
      break;
    case 'error':
      icon = '✗';
      break;
    case 'loading':
      icon = '⟳';
      break;
    default:
      icon = 'ℹ';
  }
  
  notification.innerHTML = `
    <div class="ca-notification-content">
      <span class="ca-notification-icon">${icon}</span>
      <span class="ca-notification-message">${message}</span>
    </div>
  `;
  
  // 添加到页面
  document.body.appendChild(notification);
  
  // 添加显示动画
  setTimeout(() => {
    notification.classList.add('ca-notification-show');
  }, 10);
  
  // 自动隐藏（除了加载状态）
  if (type !== 'loading') {
    setTimeout(() => {
      hideNotification(notification);
    }, 3000);
  }
}

// 隐藏通知
function hideNotification(notification) {
  if (notification && notification.parentNode) {
    notification.classList.remove('ca-notification-show');
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  }
}

// 页面加载完成后初始化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

function init() {
  console.log('辅导员提效助手内容脚本已加载');
}

// 导出函数供其他脚本使用
window.counselorAssistant = {
  showNotification: showPageNotification,
  hideNotification: hideNotification
};
