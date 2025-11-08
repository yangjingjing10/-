// 酒馆一起听插件 - 主入口文件
// 使用 SillyTavern 的扩展 API

(function() {
    'use strict';

    // 插件配置
    const PLUGIN_NAME = '酒馆一起听';
    const STORAGE_KEY = 'music_timer_data';
    
    // 全局变量
    let currentCharacterId = null;
    let timerInterval = null;
    let startTime = null;
    let audioPlayer = null;
    let isPlaying = false;
    
    // 从本地存储加载数据
    function loadData() {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            return data ? JSON.parse(data) : {};
        } catch (e) {
            console.error('加载数据失败:', e);
            return {};
        }
    }
    
    // 保存数据到本地存储
    function saveData(data) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (e) {
            console.error('保存数据失败:', e);
        }
    }
    
    // 获取当前角色ID
    function getCurrentCharacterId() {
        // 尝试多种方式获取当前角色ID
        if (window.SillyTavern && window.SillyTavern.getCurrentCharacterId) {
            return window.SillyTavern.getCurrentCharacterId();
        }
        
        // 从DOM中获取
        const charSelect = document.querySelector('#character_select, .character_select, [data-character-id]');
        if (charSelect) {
            return charSelect.dataset.characterId || charSelect.value || null;
        }
        
        // 从URL或全局变量中获取
        if (window.characterId) {
            return window.characterId;
        }
        
        return 'default';
    }
    
    // 格式化时间（秒转时分秒）
    function formatTime(seconds) {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = Math.floor(seconds % 60);
        
        if (hours > 0) {
            return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        }
        return `${minutes}:${String(secs).padStart(2, '0')}`;
    }
    
    // 更新计时器显示
    function updateTimerDisplay() {
        const data = loadData();
        const charId = getCurrentCharacterId();
        const totalTime = data[charId] ? data[charId].totalTime || 0 : 0;
        const currentTime = data[charId] ? data[charId].currentTime || 0 : 0;
        
        const timerElement = document.getElementById('music-timer-display');
        if (timerElement) {
            timerElement.textContent = `累计: ${formatTime(totalTime)} | 本次: ${formatTime(currentTime)}`;
        }
    }
    
    // 开始计时
    function startTimer() {
        if (timerInterval) return;
        
        const charId = getCurrentCharacterId();
        const data = loadData();
        
        if (!data[charId]) {
            data[charId] = {
                totalTime: 0,
                currentTime: 0,
                musicUrl: null
            };
        }
        
        startTime = Date.now();
        
        timerInterval = setInterval(() => {
            const elapsed = Math.floor((Date.now() - startTime) / 1000);
            data[charId].currentTime = elapsed;
            saveData(data);
            updateTimerDisplay();
        }, 1000);
        
        updateTimerDisplay();
    }
    
    // 停止计时
    function stopTimer() {
        if (!timerInterval) return;
        
        clearInterval(timerInterval);
        timerInterval = null;
        
        const charId = getCurrentCharacterId();
        const data = loadData();
        
        if (data[charId] && startTime) {
            const elapsed = Math.floor((Date.now() - startTime) / 1000);
            data[charId].totalTime = (data[charId].totalTime || 0) + elapsed;
            data[charId].currentTime = 0;
            saveData(data);
            startTime = null;
        }
        
        updateTimerDisplay();
    }
    
    // 播放音乐
    function playMusic(url) {
        if (!url) return;
        
        stopMusic();
        
        audioPlayer = new Audio(url);
        audioPlayer.loop = true;
        audioPlayer.volume = 0.5;
        
        audioPlayer.addEventListener('loadeddata', () => {
            audioPlayer.play().catch(e => {
                console.error('播放失败:', e);
            });
            isPlaying = true;
            updatePlayButton();
        });
        
        audioPlayer.addEventListener('error', (e) => {
            console.error('音频加载失败:', e);
            alert('音频加载失败，请检查URL是否正确');
        });
    }
    
    // 停止音乐
    function stopMusic() {
        if (audioPlayer) {
            audioPlayer.pause();
            audioPlayer = null;
            isPlaying = false;
            updatePlayButton();
        }
    }
    
    // 更新播放按钮状态
    function updatePlayButton() {
        const playBtn = document.getElementById('music-play-btn');
        if (playBtn) {
            playBtn.textContent = isPlaying ? '⏸ 暂停' : '▶ 播放';
        }
    }
    
    // 创建UI界面
    function createUI() {
        // 检查是否已存在UI
        if (document.getElementById('music-timer-container')) {
            return;
        }
        
        const container = document.createElement('div');
        container.id = 'music-timer-container';
        container.className = 'music-timer-container';
        container.innerHTML = `
            <div class="music-timer-header">
                <h3>🎵 酒馆一起听</h3>
            </div>
            <div class="music-timer-content">
                <div class="timer-section">
                    <div id="music-timer-display" class="timer-display">累计: 0:00 | 本次: 0:00</div>
                </div>
                <div class="music-section">
                    <div class="music-controls">
                        <input type="text" id="music-url-input" class="music-url-input" placeholder="输入音乐URL或选择本地文件">
                        <input type="file" id="music-file-input" accept="audio/*" style="display: none;">
                        <button id="music-upload-btn" class="music-btn">📁 选择文件</button>
                        <button id="music-load-btn" class="music-btn">🔗 加载URL</button>
                        <button id="music-play-btn" class="music-btn">▶ 播放</button>
                        <button id="music-stop-btn" class="music-btn">⏹ 停止</button>
                    </div>
                    <div class="music-info">
                        <span id="music-status">未加载音乐</span>
                    </div>
                </div>
                <div class="character-section">
                    <div class="character-info">
                        <span id="current-character">当前角色: 未选择</span>
                    </div>
                </div>
            </div>
        `;
        
        // 添加到页面
        const targetElement = document.querySelector('#extensionsMenu, .extensions_menu, #right-sidebar, .right_sidebar');
        if (targetElement) {
            targetElement.appendChild(container);
        } else {
            // 如果找不到目标元素，添加到body
            document.body.appendChild(container);
        }
        
        // 绑定事件
        setupEventListeners();
    }
    
    // 设置事件监听器
    function setupEventListeners() {
        // 文件上传按钮
        const uploadBtn = document.getElementById('music-upload-btn');
        const fileInput = document.getElementById('music-file-input');
        
        if (uploadBtn && fileInput) {
            uploadBtn.addEventListener('click', () => {
                fileInput.click();
            });
            
            fileInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    const url = URL.createObjectURL(file);
                    const charId = getCurrentCharacterId();
                    const data = loadData();
                    
                    if (!data[charId]) {
                        data[charId] = { totalTime: 0, currentTime: 0, musicUrl: null };
                    }
                    
                    data[charId].musicUrl = url;
                    saveData(data);
                    
                    document.getElementById('music-url-input').value = file.name;
                    document.getElementById('music-status').textContent = `已加载: ${file.name}`;
                    
                    playMusic(url);
                    startTimer();
                }
            });
        }
        
        // 加载URL按钮
        const loadBtn = document.getElementById('music-load-btn');
        const urlInput = document.getElementById('music-url-input');
        
        if (loadBtn && urlInput) {
            loadBtn.addEventListener('click', () => {
                const url = urlInput.value.trim();
                if (!url) {
                    alert('请输入音乐URL');
                    return;
                }
                
                const charId = getCurrentCharacterId();
                const data = loadData();
                
                if (!data[charId]) {
                    data[charId] = { totalTime: 0, currentTime: 0, musicUrl: null };
                }
                
                data[charId].musicUrl = url;
                saveData(data);
                
                document.getElementById('music-status').textContent = `已加载: ${url}`;
                
                playMusic(url);
                startTimer();
            });
        }
        
        // 播放/暂停按钮
        const playBtn = document.getElementById('music-play-btn');
        if (playBtn) {
            playBtn.addEventListener('click', () => {
                if (isPlaying) {
                    audioPlayer.pause();
                    isPlaying = false;
                    stopTimer();
                } else {
                    if (audioPlayer) {
                        audioPlayer.play();
                        isPlaying = true;
                        startTimer();
                    } else {
                        const charId = getCurrentCharacterId();
                        const data = loadData();
                        if (data[charId] && data[charId].musicUrl) {
                            playMusic(data[charId].musicUrl);
                            startTimer();
                        } else {
                            alert('请先加载音乐');
                        }
                    }
                }
                updatePlayButton();
            });
        }
        
        // 停止按钮
        const stopBtn = document.getElementById('music-stop-btn');
        if (stopBtn) {
            stopBtn.addEventListener('click', () => {
                stopMusic();
                stopTimer();
            });
        }
    }
    
    // 监听角色切换
    function watchCharacterChange() {
        let lastCharacterId = getCurrentCharacterId();
        
        setInterval(() => {
            const currentCharId = getCurrentCharacterId();
            if (currentCharId !== lastCharacterId) {
                // 角色切换了
                stopTimer();
                stopMusic();
                
                lastCharacterId = currentCharId;
                
                // 更新显示
                updateTimerDisplay();
                updateCharacterInfo();
                
                // 加载该角色的音乐（如果有）
                const data = loadData();
                if (data[currentCharId] && data[currentCharId].musicUrl) {
                    document.getElementById('music-url-input').value = data[currentCharId].musicUrl;
                    document.getElementById('music-status').textContent = '已保存音乐，点击播放';
                }
            }
        }, 1000);
    }
    
    // 更新角色信息显示
    function updateCharacterInfo() {
        const charId = getCurrentCharacterId();
        const charInfo = document.getElementById('current-character');
        if (charInfo) {
            charInfo.textContent = `当前角色: ${charId}`;
        }
    }
    
    // 加载样式文件
    function loadStyles() {
        // 检查是否已加载样式
        if (document.getElementById('music-timer-styles')) {
            return;
        }
        
        // 尝试从当前脚本路径推断样式文件路径
        const scripts = document.getElementsByTagName('script');
        let stylePath = './style.css';
        
        for (let script of scripts) {
            if (script.src && script.src.includes('index.js')) {
                const scriptPath = script.src.substring(0, script.src.lastIndexOf('/'));
                stylePath = scriptPath + '/style.css';
                break;
            }
        }
        
        const link = document.createElement('link');
        link.id = 'music-timer-styles';
        link.rel = 'stylesheet';
        link.type = 'text/css';
        link.href = stylePath;
        
        document.head.appendChild(link);
    }
    
    // 初始化插件
    function init() {
        console.log(`${PLUGIN_NAME} 插件初始化中...`);
        
        // 加载样式文件
        loadStyles();
        
        // 等待DOM加载完成
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                createUI();
                watchCharacterChange();
                updateTimerDisplay();
                updateCharacterInfo();
            });
        } else {
            createUI();
            watchCharacterChange();
            updateTimerDisplay();
            updateCharacterInfo();
        }
        
        console.log(`${PLUGIN_NAME} 插件初始化完成`);
    }
    
    // 注册扩展
    if (typeof window.SillyTavern !== 'undefined' && window.SillyTavern.registerExtension) {
        window.SillyTavern.registerExtension({
            name: PLUGIN_NAME,
            init: init
        });
    } else {
        // 如果 SillyTavern API 还未加载，等待加载
        window.addEventListener('load', () => {
            if (typeof window.SillyTavern !== 'undefined' && window.SillyTavern.registerExtension) {
                window.SillyTavern.registerExtension({
                    name: PLUGIN_NAME,
                    init: init
                });
            } else {
                // 如果还是没有，直接初始化（兼容模式）
                console.warn('SillyTavern API 未找到，使用兼容模式');
                init();
            }
        });
    }
    
})();

