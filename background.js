/**
 * 后台服务脚本 - 处理右键菜单、API调用等
 */

// AI服务配置
const AI_SERVICES = {
  siliconflow: {
    name: '硅基流动',
    baseUrl: 'https://api.siliconflow.cn/v1/chat/completions',
    model: 'deepseek-ai/DeepSeek-V3'
  },
  openai: {
    name: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1/chat/completions',
    model: 'gpt-4o-mini'
  },
  gemini: {
    name: 'Gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/models',
    model: 'gemini-1.5-flash'
  },
  deepseek: {
    name: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com/v1/chat/completions',
    model: 'deepseek-chat'
  },
  moonshot: {
    name: '月之暗面',
    baseUrl: 'https://api.moonshot.cn/v1/chat/completions',
    model: 'moonshot-v1-8k'
  }
};

// 文本改写提示词模板
const REWRITE_PROMPTS = {
  student: `请将以下内容改写为适合发给学生的通知，要求：
1. 语气亲切友好，不要过于严肃
2. 内容清晰易懂，重点突出
3. 保持原意不变
4. 如有时间地点等重要信息，请突出显示
5. 字数控制在原文的80-120%之间

原文内容：`,
  
  cadre: `请将以下内容改写为适合发给班干部的通知，要求：
1. 语气正式但不失亲切
2. 突出班干部的职责和作用
3. 明确具体的执行要求
4. 保持原意和重要信息
5. 字数控制在原文的90-130%之间

原文内容：`,
  
  leader: `请将以下内容改写为向领导汇报的格式，要求：
1. 语气正式严谨
2. 逻辑清晰，条理分明
3. 突出工作成果和问题
4. 简洁明了，重点突出
5. 符合公文写作规范

原文内容：`
};

// 安装时创建右键菜单
chrome.runtime.onInstalled.addListener(() => {
  createContextMenus();
  console.log('辅导员提效助手已安装，版本:', chrome.runtime.getManifest().version);
  
  // 初始化时检查配置
  chrome.storage.local.get(['activeService', 'aiConfigs']).then((result) => {
    console.log('当前配置:', result);
  });
});

// 创建右键菜单
function createContextMenus() {
  // 清除已有菜单
  chrome.contextMenus.removeAll();

  // 选中文本时的菜单
  chrome.contextMenus.create({
    id: 'rewrite-student',
    title: '改写为学生通知并复制',
    contexts: ['selection'],
    documentUrlPatterns: ['http://*/*', 'https://*/*']
  });

  chrome.contextMenus.create({
    id: 'rewrite-cadre',
    title: '改写为班干部通知并复制',
    contexts: ['selection'],
    documentUrlPatterns: ['http://*/*', 'https://*/*']
  });

  chrome.contextMenus.create({
    id: 'rewrite-leader',
    title: '改写为向领导汇报并复制',
    contexts: ['selection'],
    documentUrlPatterns: ['http://*/*', 'https://*/*']
  });


}

// 处理右键菜单点击
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  console.log('右键菜单点击:', info.menuItemId, 'Tab:', tab.id);
  
  try {
    switch (info.menuItemId) {
      case 'rewrite-student':
        await handleTextRewrite(info.selectionText, 'student', tab);
        break;
      case 'rewrite-cadre':
        await handleTextRewrite(info.selectionText, 'cadre', tab);
        break;
      case 'rewrite-leader':
        await handleTextRewrite(info.selectionText, 'leader', tab);
        break;
      default:
        console.warn('未知的右键菜单项:', info.menuItemId);
    }
  } catch (error) {
    console.error('处理右键菜单失败:', error);
    showNotification(tab, '操作失败，请重试', 'error');
  }
});

// 处理文本改写
async function handleTextRewrite(selectedText, type, tab) {
  if (!selectedText || selectedText.trim() === '') {
    showNotification(tab, '请先选择要改写的文本', 'error');
    return;
  }

  try {
    showNotification(tab, '正在改写中...', 'loading');
    
    const prompt = REWRITE_PROMPTS[type] + selectedText;
    const rewrittenText = await callAI(prompt);
    
    // 复制到剪贴板
    await copyToClipboard(rewrittenText, tab.id);
    
    showNotification(tab, '已改写并复制到剪贴板', 'success');
  } catch (error) {
    console.error('文本改写失败:', error);
    showNotification(tab, '改写失败，请检查AI服务配置', 'error');
  }
}

// 获取页面内容
async function getPageContent(tab) {
  try {
    console.log('开始执行页面内容获取脚本，tabId:', tab.id);
    
    // 检查 chrome.scripting API 是否可用
    if (!chrome.scripting) {
      throw new Error('chrome.scripting API 不可用，请检查插件权限配置');
    }
    
    // 检查是否是特殊页面（chrome://、moz-extension:// 等）
    if (tab.url && (tab.url.startsWith('chrome://') || 
                    tab.url.startsWith('chrome-extension://') || 
                    tab.url.startsWith('moz-extension://') ||
                    tab.url.startsWith('edge://') ||
                    tab.url.startsWith('about:'))) {
      throw new Error('无法在特殊页面（浏览器内部页面、扩展页面等）上获取内容');
    }
    
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      function: () => {
        console.log('页面脚本开始执行');
        
        // 尝试获取主要内容区域
        let textContent = '';
        
        // 优先尝试获取主要内容区域
        const mainSelectors = [
          'main',
          'article', 
          '.content',
          '.main-content',
          '#content',
          '#main',
          '.post-content',
          '.article-content',
          '.entry-content',
          '.post-body',
          '.article-body'
        ];
        
        console.log('尝试获取主要内容区域...');
        for (const selector of mainSelectors) {
          const element = document.querySelector(selector);
          if (element) {
            textContent = element.innerText || element.textContent || '';
            console.log(`找到内容区域 ${selector}，长度:`, textContent.length);
            if (textContent.trim().length > 100) {
              break;
            }
          }
        }
        
        // 如果主要内容区域没有足够内容，使用body
        if (!textContent || textContent.trim().length < 100) {
          console.log('主要内容区域内容不足，使用body');
          textContent = document.body.innerText || document.body.textContent || '';
          console.log('body内容长度:', textContent.length);
        }
        
        // 清理文本：移除多余空白和换行
        textContent = textContent
          .replace(/\s+/g, ' ')
          .replace(/\n\s*\n/g, '\n')
          .trim();
        
        console.log('清理后内容长度:', textContent.length);
        
        // 限制长度，避免API调用过大
        const finalContent = textContent.substring(0, 2000);
        console.log('最终返回内容长度:', finalContent.length);
        console.log('内容预览:', finalContent.substring(0, 100) + '...');
        
        return finalContent;
      }
    });
    
    const content = results[0]?.result || '';
    console.log('脚本执行完成，获取到内容长度:', content.length);
    
    return content.trim();
  } catch (error) {
    console.error('获取页面内容失败:', error);
    
    // 更详细的错误信息
    if (error.message.includes('chrome.scripting API 不可用')) {
      throw new Error('插件权限不足，请重新加载插件或检查 manifest.json 配置');
    } else if (error.message.includes('Cannot access')) {
      throw new Error('无法访问此页面内容（可能是特殊页面如chrome://、扩展页面等）');
    } else if (error.message.includes('特殊页面')) {
      throw error; // 直接抛出我们自定义的错误信息
    } else {
      throw new Error(`页面内容获取失败: ${error.message}`);
    }
  }
}

// 调用AI服务
async function callAI(prompt) {
  console.log('开始调用AI服务...');
  
  const config = await getActiveAIConfig();
  if (!config) {
    throw new Error('未配置AI服务或API Key');
  }

  console.log('使用AI服务:', config.service, '模型:', config.model);
  
  // 针对Gemini的特殊处理
  if (config.service === 'gemini') {
    return await callGeminiAPI(prompt, config);
  }

  const requestBody = {
    model: config.model,
    messages: [
      {
        role: 'user',
        content: prompt
      }
    ],
    max_tokens: 512,
    temperature: 0.7,
    top_p: 0.7
  };

  // 针对硅基流动的特殊配置
  if (config.service === 'siliconflow') {
    requestBody.enable_thinking = true;
    requestBody.thinking_budget = 4096;
    requestBody.min_p = 0.05;
    requestBody.top_k = 50;
    requestBody.frequency_penalty = 0.5;
    requestBody.n = 1;
  }

  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${config.apiKey}`
  };

  console.log('发送请求到:', config.baseUrl);
  console.log('请求体:', JSON.stringify(requestBody, null, 2));

  const response = await fetch(config.baseUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify(requestBody)
  });

  console.log('响应状态:', response.status, response.statusText);

  if (!response.ok) {
    const errorText = await response.text();
    console.error('API响应错误:', errorText);
    throw new Error(`AI服务请求失败: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  console.log('AI响应数据:', data);
  
  // 处理不同服务商的响应格式
  if (data.choices && data.choices[0] && data.choices[0].message) {
    const result = data.choices[0].message.content;
    console.log('AI生成结果:', result);
    return result;
  }
  
  console.error('AI服务返回格式异常:', data);
  throw new Error('AI服务返回格式异常');
}

// Gemini API调用（因为格式与其他服务不同）
async function callGeminiAPI(prompt, config) {
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${config.model}:generateContent?key=${config.apiKey}`;
  
  const requestBody = {
    contents: [
      {
        parts: [
          {
            text: prompt
          }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.7,
      topP: 0.7,
      maxOutputTokens: 512
    }
  };

  console.log('发送Gemini请求到:', apiUrl);

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Gemini API响应错误:', errorText);
    throw new Error(`Gemini API请求失败: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  console.log('Gemini响应数据:', data);
  
  if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) {
    const result = data.candidates[0].content.parts[0].text;
    console.log('Gemini生成结果:', result);
    return result;
  }
  
  console.error('Gemini API返回格式异常:', data);
  throw new Error('Gemini API返回格式异常');
}

// 获取当前激活的AI配置
async function getActiveAIConfig() {
  try {
    const result = await chrome.storage.local.get(['activeService', 'aiConfigs']);
    const activeService = result.activeService;
    const aiConfigs = result.aiConfigs || {};
    
    if (!activeService || !aiConfigs[activeService]) {
      return null;
    }
    
    const config = aiConfigs[activeService];
    return {
      service: activeService,
      baseUrl: config.baseUrl || AI_SERVICES[activeService].baseUrl,
      model: config.model || AI_SERVICES[activeService].model,
      apiKey: config.apiKey
    };
  } catch (error) {
    console.error('获取AI配置失败:', error);
    return null;
  }
}

// 复制文本到剪贴板
async function copyToClipboard(text, tabId = null) {
  try {
    // 如果没有指定tabId，获取当前活动标签页
    if (!tabId) {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      tabId = tabs[0]?.id;
    }
    
    if (!tabId) {
      throw new Error('无法获取标签页ID');
    }

    await chrome.scripting.executeScript({
      target: { tabId: tabId },
      function: (textToCopy) => {
        return navigator.clipboard.writeText(textToCopy);
      },
      args: [text]
    });
  } catch (error) {
    console.error('复制到剪贴板失败:', error);
    throw error;
  }
}

// 显示通知
async function showNotification(tab, message, type = 'info') {
  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      function: (msg, notificationType) => {
        window.postMessage({
          type: 'COUNSELOR_ASSISTANT_NOTIFICATION',
          message: msg,
          notificationType: notificationType
        }, '*');
      },
      args: [message, type]
    });
  } catch (error) {
    console.error('显示通知失败:', error);
  }
}

// 处理来自popup的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  (async () => {
    try {
      switch (request.action) {
        case 'testAIConnection':
          const result = await testAIConnection(request.service, request.config);
          sendResponse({ success: true, result });
          break;
        
        case 'processClipboard':
          const processedText = await processClipboardText(request.text, request.type);
          sendResponse({ success: true, result: processedText });
          break;
          
        case 'generatePrompt':
          const prompt = await generateWritingPrompt(request.content, request.type);
          sendResponse({ success: true, result: prompt });
          break;
          
        case 'getPageInfo':
          const pageInfo = await getPageInfo(request.needAISummary);
          sendResponse({ success: true, result: pageInfo });
          break;
          
        default:
          sendResponse({ success: false, error: '未知操作' });
      }
    } catch (error) {
      console.error('处理消息失败:', error);
      sendResponse({ success: false, error: error.message });
    }
  })();
  
  return true; // 保持消息通道开启
});

// 测试AI连接
async function testAIConnection(service, config) {
  const testPrompt = '请回复"连接测试成功"';
  
  // 针对Gemini的特殊处理
  if (service === 'gemini') {
    return await testGeminiConnection(config);
  }
  
  const requestBody = {
    model: config.model || AI_SERVICES[service].model,
    messages: [{ role: 'user', content: testPrompt }],
    max_tokens: 50,
    temperature: 0.1
  };

  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${config.apiKey}`
  };

  const baseUrl = config.baseUrl || AI_SERVICES[service].baseUrl;
  
  const response = await fetch(baseUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    throw new Error(`连接失败: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  
  if (data.choices && data.choices[0] && data.choices[0].message) {
    return '连接成功！';
  }
  
  throw new Error('响应格式异常');
}

// 测试Gemini连接
async function testGeminiConnection(config) {
  const testPrompt = '请回复"连接测试成功"';
  const model = config.model || AI_SERVICES.gemini.model;
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${config.apiKey}`;
  
  const requestBody = {
    contents: [
      {
        parts: [
          {
            text: testPrompt
          }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.1,
      maxOutputTokens: 50
    }
  };

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    throw new Error(`Gemini连接失败: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  
  if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) {
    return '连接成功！';
  }
  
  throw new Error('Gemini响应格式异常');
}

// 处理剪贴板文本
async function processClipboardText(text, type) {
  const prompt = REWRITE_PROMPTS[type] + text;
  return await callAI(prompt);
}

// 获取页面信息（用于插件面板）
async function getPageInfo(needAISummary = false) {
  try {
    console.log('开始获取页面信息，需要AI摘要:', needAISummary);
    
    // 获取当前活动标签页
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    const tab = tabs[0];
    
    if (!tab) {
      throw new Error('无法获取当前标签页');
    }
    
    const title = tab.title || '无标题';
    const url = tab.url || '';
    
    console.log('页面基本信息:', { title, url });
    
    let result = `${title}\n${url}`;
    
    if (needAISummary) {
      try {
        console.log('开始获取页面内容...');
        
        // 首先检查AI配置
        const aiConfig = await getActiveAIConfig();
        if (!aiConfig) {
          console.error('AI配置未设置');
          throw new Error('AI服务未配置，请先在设置中配置API Key');
        }
        
        console.log('AI配置正常:', aiConfig.service);
        
        // 获取页面内容进行AI总结
        const pageContent = await getPageContent(tab);
        console.log('获取到的页面内容长度:', pageContent ? pageContent.length : 0);
        
        if (pageContent && pageContent.trim()) {
          console.log('页面内容预览:', pageContent.substring(0, 200) + '...');
          
          const summaryPrompt = `请为以下网页内容生成一个简洁的摘要（200字以内）：\n标题：${title}\n内容：${pageContent}`;
          
          console.log('开始调用AI生成摘要...');
          const summary = await callAI(summaryPrompt);
          console.log('AI摘要生成结果:', summary);
          
          if (summary && summary.trim()) {
            result = `${title}\n${url}\n\n摘要：${summary}`;
            console.log('最终结果包含摘要');
          } else {
            console.warn('AI返回的摘要为空');
            throw new Error('AI返回的摘要为空，请重试');
          }
        } else {
          console.warn('页面内容为空或获取失败');
          throw new Error('无法获取页面内容，可能是页面加载未完成或权限问题');
        }
      } catch (aiError) {
        console.error('AI摘要生成失败:', aiError);
        // 重新抛出错误，让前端能够显示具体错误信息
        throw new Error(`AI摘要生成失败: ${aiError.message}`);
      }
    }
    
    console.log('最终返回结果长度:', result.length);
    return result;
  } catch (error) {
    console.error('获取页面信息失败:', error);
    throw error;
  }
}

// 生成写作提示
async function generateWritingPrompt(content, type) {
  let promptTemplate = '';
  
  switch (type) {
    case 'news':
      promptTemplate = `请基于以下活动信息，生成一个用于撰写新闻稿的详细Prompt：
活动信息：${content}

请生成一个包含以下要素的Prompt：
1. 新闻稿的基本结构（标题、导语、正文、结尾）
2. 需要突出的关键信息点
3. 适合的写作风格和语调
4. 字数要求建议
5. 注意事项`;
      break;
      
    case 'summary':
      promptTemplate = `请基于以下活动信息，生成一个用于撰写活动总结的详细Prompt：
活动信息：${content}

请生成一个包含以下要素的Prompt：
1. 总结报告的结构框架
2. 需要分析的关键数据和成果
3. 问题反思和改进建议的方向
4. 适合的总结风格
5. 篇幅建议`;
      break;
      
    case 'speech':
      promptTemplate = `请基于以下信息，生成一个用于撰写发言稿的详细Prompt：
活动/场合信息：${content}

请生成一个包含以下要素的Prompt：
1. 发言稿的基本结构
2. 开场白和结尾的建议
3. 主要内容要点
4. 语言风格和情感基调
5. 时长和篇幅建议`;
      break;
      
    default:
      promptTemplate = `请基于以下内容，生成一个用于AI写作的详细Prompt：
内容：${content}

请生成一个结构清晰、要求明确的写作Prompt。`;
  }
  
  return await callAI(promptTemplate);
}

console.log('辅导员提效助手后台脚本已加载');
