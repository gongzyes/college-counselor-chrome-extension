/**
 * 弹窗脚本 - 处理用户界面交互
 */

// DOM元素引用
const elements = {
  // 主要内容区域
  mainContent: document.getElementById('mainContent'),
  settingsContent: document.getElementById('settingsContent'),
  
  // 头部按钮
  settingsBtn: document.getElementById('settingsBtn'),
  backBtn: document.getElementById('backBtn'),
  
  // 剪贴板相关
  clipboardContent: document.getElementById('clipboardContent'),
  readClipboardBtn: document.getElementById('readClipboardBtn'),
  clipboardActions: document.getElementById('clipboardActions'),
  rewriteStudentBtn: document.getElementById('rewriteStudentBtn'),
  rewriteCadreBtn: document.getElementById('rewriteCadreBtn'),
  rewriteLeaderBtn: document.getElementById('rewriteLeaderBtn'),
  
  // 结果显示
  resultSection: document.getElementById('resultSection'),
  resultText: document.getElementById('resultText'),
  copyResultBtn: document.getElementById('copyResultBtn'),
  clearResultBtn: document.getElementById('clearResultBtn'),
  
  // Prompt生成器
  promptType: document.getElementById('promptType'),
  promptInput: document.getElementById('promptInput'),
  generatePromptBtn: document.getElementById('generatePromptBtn'),
  promptResultSection: document.getElementById('promptResultSection'),
  promptResultText: document.getElementById('promptResultText'),
  copyPromptBtn: document.getElementById('copyPromptBtn'),
  clearPromptBtn: document.getElementById('clearPromptBtn'),
  
  // 页面信息处理
  copyPageBasicBtn: document.getElementById('copyPageBasicBtn'),
  copyPageAIBtn: document.getElementById('copyPageAIBtn'),
  
  // 设置相关
  activeService: document.getElementById('activeService'),
  saveSettingsBtn: document.getElementById('saveSettingsBtn'),
  
  // 加载状态
  loadingOverlay: document.getElementById('loadingOverlay')
};

// 应用状态
const state = {
  currentClipboardText: '',
  aiConfigs: {},
  activeService: ''
};

// 页面初始化
document.addEventListener('DOMContentLoaded', async () => {
  await initializeApp();
  bindEvents();
  await loadSettings();
  await checkClipboard();
});

// 初始化应用
async function initializeApp() {
  console.log('辅导员提效助手弹窗已加载');
}

// 绑定事件监听器
function bindEvents() {
  // 导航按钮
  elements.settingsBtn.addEventListener('click', showSettings);
  elements.backBtn.addEventListener('click', showMain);
  
  // 剪贴板操作
  elements.readClipboardBtn.addEventListener('click', checkClipboard);
  elements.rewriteStudentBtn.addEventListener('click', () => rewriteText('student'));
  elements.rewriteCadreBtn.addEventListener('click', () => rewriteText('cadre'));
  elements.rewriteLeaderBtn.addEventListener('click', () => rewriteText('leader'));
  
  // 结果操作
  elements.copyResultBtn.addEventListener('click', copyResult);
  elements.clearResultBtn.addEventListener('click', clearResult);
  
  // Prompt生成器
  elements.generatePromptBtn.addEventListener('click', generatePrompt);
  elements.copyPromptBtn.addEventListener('click', copyPromptResult);
  elements.clearPromptBtn.addEventListener('click', clearPromptResult);
  
  // 页面信息处理
  elements.copyPageBasicBtn.addEventListener('click', () => copyPageInfo(false));
  elements.copyPageAIBtn.addEventListener('click', () => copyPageInfo(true));
  
  // 设置页面
  elements.activeService.addEventListener('change', updateActiveService);
  elements.saveSettingsBtn.addEventListener('click', saveSettings);
  
  // 标签页切换
  bindTabEvents();
  
  // 连通性测试
  bindTestEvents();
}

// 绑定标签页事件
function bindTabEvents() {
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');
  
  tabButtons.forEach(button => {
    button.addEventListener('click', () => {
      const service = button.dataset.service;
      
      // 更新按钮状态
      tabButtons.forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');
      
      // 更新内容显示
      tabContents.forEach(content => {
        content.classList.remove('active');
        if (content.dataset.service === service) {
          content.classList.add('active');
        }
      });
    });
  });
}

// 绑定测试按钮事件
function bindTestEvents() {
  const testButtons = document.querySelectorAll('.test-btn');
  
  testButtons.forEach(button => {
    button.addEventListener('click', async () => {
      const service = button.dataset.service;
      await testConnection(service);
    });
  });
}

// 显示设置页面
function showSettings() {
  elements.mainContent.style.display = 'none';
  elements.settingsContent.style.display = 'block';
}

// 显示主页面
function showMain() {
  elements.settingsContent.style.display = 'none';
  elements.mainContent.style.display = 'block';
}

// 检查剪贴板内容
async function checkClipboard() {
  try {
    const text = await navigator.clipboard.readText();
    
    if (text && text.trim() !== '' && text !== state.currentClipboardText) {
      state.currentClipboardText = text;
      displayClipboardContent(text);
    } else if (!text || text.trim() === '') {
      showClipboardPlaceholder();
    }
  } catch (error) {
    console.error('读取剪贴板失败:', error);
    showClipboardError();
  }
}

// 显示剪贴板内容
function displayClipboardContent(text) {
  elements.clipboardContent.innerHTML = `
    <div class="clipboard-text">${escapeHtml(text)}</div>
  `;
  elements.clipboardActions.style.display = 'flex';
}

// 显示剪贴板占位符
function showClipboardPlaceholder() {
  elements.clipboardContent.innerHTML = `
    <div class="clipboard-placeholder">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
      </svg>
      <p>从微信、QQ等应用复制内容后，这里会自动显示</p>
      <button id="readClipboardBtn" class="btn btn-primary">读取剪贴板</button>
    </div>
  `;
  elements.clipboardActions.style.display = 'none';
  
  // 重新绑定按钮事件
  document.getElementById('readClipboardBtn').addEventListener('click', checkClipboard);
}

// 显示剪贴板错误
function showClipboardError() {
  elements.clipboardContent.innerHTML = `
    <div class="clipboard-placeholder">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="15" y1="9" x2="9" y2="15"></line>
        <line x1="9" y1="9" x2="15" y2="15"></line>
      </svg>
      <p>无法访问剪贴板，请手动授权或重试</p>
      <button id="readClipboardBtn" class="btn btn-primary">重试</button>
    </div>
  `;
  elements.clipboardActions.style.display = 'none';
  
  // 重新绑定按钮事件
  document.getElementById('readClipboardBtn').addEventListener('click', checkClipboard);
}

// 改写文本
async function rewriteText(type) {
  if (!state.currentClipboardText.trim()) {
    showMessage('请先复制需要改写的内容', 'error');
    return;
  }
  
  try {
    showLoading(true);
    
    const response = await chrome.runtime.sendMessage({
      action: 'processClipboard',
      text: state.currentClipboardText,
      type: type
    });
    
    if (response.success) {
      showResult(response.result);
      showMessage('文本改写完成', 'success');
    } else {
      throw new Error(response.error);
    }
  } catch (error) {
    console.error('改写失败:', error);
    showMessage('改写失败：' + error.message, 'error');
  } finally {
    showLoading(false);
  }
}

// 生成Prompt
async function generatePrompt() {
  const content = elements.promptInput.value.trim();
  const type = elements.promptType.value;
  
  if (!content) {
    showMessage('请输入活动信息或素材', 'error');
    return;
  }
  
  try {
    showLoading(true);
    
    const response = await chrome.runtime.sendMessage({
      action: 'generatePrompt',
      content: content,
      type: type
    });
    
    if (response.success) {
      showPromptResult(response.result);
      showMessage('Prompt生成完成', 'success');
    } else {
      throw new Error(response.error);
    }
  } catch (error) {
    console.error('Prompt生成失败:', error);
    showMessage('生成失败：' + error.message, 'error');
  } finally {
    showLoading(false);
  }
}

// 显示结果
function showResult(text) {
  elements.resultText.value = text;
  elements.resultSection.style.display = 'block';
  elements.resultSection.scrollIntoView({ behavior: 'smooth' });
}

// 显示Prompt结果
function showPromptResult(text) {
  elements.promptResultText.value = text;
  elements.promptResultSection.style.display = 'block';
  elements.promptResultSection.scrollIntoView({ behavior: 'smooth' });
}

// 复制结果
async function copyResult() {
  try {
    await navigator.clipboard.writeText(elements.resultText.value);
    showMessage('已复制到剪贴板', 'success');
  } catch (error) {
    console.error('复制失败:', error);
    showMessage('复制失败', 'error');
  }
}

// 复制Prompt结果
async function copyPromptResult() {
  try {
    await navigator.clipboard.writeText(elements.promptResultText.value);
    showMessage('Prompt已复制到剪贴板', 'success');
  } catch (error) {
    console.error('复制失败:', error);
    showMessage('复制失败', 'error');
  }
}

// 清空结果
function clearResult() {
  elements.resultText.value = '';
  elements.resultSection.style.display = 'none';
}

// 清空Prompt结果
function clearPromptResult() {
  elements.promptResultText.value = '';
  elements.promptResultSection.style.display = 'none';
}

// 复制页面信息
async function copyPageInfo(needAISummary) {
  try {
    showLoading(true);
    console.log('开始复制页面信息，需要AI摘要:', needAISummary);
    
    const response = await chrome.runtime.sendMessage({
      action: 'getPageInfo',
      needAISummary: needAISummary
    });
    
    console.log('后台响应:', response);
    
    if (response.success) {
      console.log('页面信息获取成功，结果长度:', response.result.length);
      console.log('结果内容:', response.result);
      
      await navigator.clipboard.writeText(response.result);
      
      if (needAISummary) {
        // 检查结果是否包含摘要
        if (response.result.includes('摘要：')) {
          showMessage('页面信息（含AI摘要）已复制到剪贴板', 'success');
        } else {
          showMessage('页面基本信息已复制，AI摘要生成失败', 'error');
        }
      } else {
        showMessage('页面基本信息已复制到剪贴板', 'success');
      }
    } else {
      console.error('后台处理失败:', response.error);
      throw new Error(response.error);
    }
  } catch (error) {
    console.error('复制页面信息失败:', error);
    
    // 提供更详细的错误信息
    let errorMessage = '复制失败';
    
    if (error.message.includes('AI服务未配置')) {
      errorMessage = 'AI服务未配置，请先在设置中配置API Key';
    } else if (error.message.includes('AI摘要生成失败')) {
      errorMessage = error.message;
    } else if (error.message.includes('无法访问此页面内容')) {
      errorMessage = '无法访问此页面内容，请尝试在普通网页上使用';
    } else if (error.message.includes('页面内容获取失败')) {
      errorMessage = '页面内容获取失败，请刷新页面后重试';
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    showMessage(errorMessage, 'error');
  } finally {
    showLoading(false);
  }
}

// 测试连接
async function testConnection(service) {
  const config = getServiceConfig(service);
  if (!config.apiKey) {
    showTestResult(service, '请先填写API Key', 'error');
    return;
  }
  
  const testButton = document.querySelector(`[data-service="${service}"].test-btn`);
  const originalText = testButton.textContent;
  
  try {
    testButton.textContent = '测试中...';
    testButton.disabled = true;
    showTestResult(service, '连接测试中...', 'loading');
    
    const response = await chrome.runtime.sendMessage({
      action: 'testAIConnection',
      service: service,
      config: config
    });
    
    if (response.success) {
      showTestResult(service, response.result, 'success');
    } else {
      throw new Error(response.error);
    }
  } catch (error) {
    console.error('连接测试失败:', error);
    showTestResult(service, '连接失败：' + error.message, 'error');
  } finally {
    testButton.textContent = originalText;
    testButton.disabled = false;
  }
}

// 显示测试结果
function showTestResult(service, message, type) {
  const resultElement = document.querySelector(`[data-service="${service}"].test-result`);
  resultElement.textContent = message;
  resultElement.className = `test-result ${type}`;
}

// 获取服务配置
function getServiceConfig(service) {
  return {
    apiKey: document.getElementById(`${service}-apikey`).value,
    baseUrl: document.getElementById(`${service}-baseurl`)?.value,
    model: document.getElementById(`${service}-model`).value
  };
}

// 更新激活服务
function updateActiveService() {
  state.activeService = elements.activeService.value;
}

// 保存设置
async function saveSettings() {
  try {
    showLoading(true);
    
    // 收集所有服务配置
    const services = ['siliconflow', 'openai', 'gemini', 'deepseek', 'moonshot'];
    const aiConfigs = {};
    
    services.forEach(service => {
      const config = getServiceConfig(service);
      if (config.apiKey) {
        aiConfigs[service] = config;
      }
    });
    
    // 保存到存储
    await chrome.storage.local.set({
      aiConfigs: aiConfigs,
      activeService: state.activeService
    });
    
    state.aiConfigs = aiConfigs;
    
    showMessage('设置已保存', 'success');
  } catch (error) {
    console.error('保存设置失败:', error);
    showMessage('保存失败：' + error.message, 'error');
  } finally {
    showLoading(false);
  }
}

// 加载设置
async function loadSettings() {
  try {
    const result = await chrome.storage.local.get(['aiConfigs', 'activeService']);
    
    state.aiConfigs = result.aiConfigs || {};
    state.activeService = result.activeService || '';
    
    // 填充表单
    Object.keys(state.aiConfigs).forEach(service => {
      const config = state.aiConfigs[service];
      const apiKeyInput = document.getElementById(`${service}-apikey`);
      const baseUrlInput = document.getElementById(`${service}-baseurl`);
      const modelInput = document.getElementById(`${service}-model`);
      
      if (apiKeyInput) apiKeyInput.value = config.apiKey || '';
      if (baseUrlInput && config.baseUrl) baseUrlInput.value = config.baseUrl;
      if (modelInput && config.model) modelInput.value = config.model;
    });
    
    // 设置激活服务
    elements.activeService.value = state.activeService;
  } catch (error) {
    console.error('加载设置失败:', error);
  }
}

// 显示加载状态
function showLoading(show) {
  elements.loadingOverlay.style.display = show ? 'flex' : 'none';
}

// 显示消息
function showMessage(message, type = 'info') {
  // 创建简单的消息提示
  const messageElement = document.createElement('div');
  messageElement.className = `message message-${type}`;
  messageElement.textContent = message;
  messageElement.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 12px 16px;
    background: ${type === 'success' ? '#52c41a' : type === 'error' ? '#ff4d4f' : '#1890ff'};
    color: white;
    border-radius: 6px;
    z-index: 10000;
    font-size: 13px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    transform: translateX(100%);
    transition: transform 0.3s ease;
  `;
  
  document.body.appendChild(messageElement);
  
  // 显示动画
  setTimeout(() => {
    messageElement.style.transform = 'translateX(0)';
  }, 10);
  
  // 自动隐藏
  setTimeout(() => {
    messageElement.style.transform = 'translateX(100%)';
    setTimeout(() => {
      if (messageElement.parentNode) {
        messageElement.parentNode.removeChild(messageElement);
      }
    }, 300);
  }, 3000);
}

// HTML转义
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// 定期检查剪贴板
setInterval(async () => {
  if (document.visibilityState === 'visible') {
    await checkClipboard();
  }
}, 2000);

console.log('辅导员提效助手弹窗脚本已加载');
