# 手机控制页面（Web Bluetooth PWA）

一套静态网页文件，安卓手机 Chrome 打开即可控制 ESP32 的灯，无需安装 App；
也支持"安装"到手机主屏幕，用起来像一个真正的 App。

## 文件清单（部署时全部上传到仓库同一目录）

| 文件 | 作用 |
|------|------|
| `index.html` | 控制页面本体 |
| `manifest.json` | PWA 清单：应用名称、图标、全屏显示 |
| `sw.js` | 离线缓存脚本 |
| `icon-192.png` / `icon-512.png` | 应用图标 |
| `icon-maskable-512.png` | 自适应图标（启动器裁圆角用） |

## 功能

- 🔗 扫描并连接 ESP32（广播名 `MP-LED`）
- 💡 开灯 / 关灯 / 切换 三个按钮（快速连点会自动排队发送）
- 🔄 读取当前状态；订阅 NOTIFY 实时同步灯状态
- 🔁 意外断开后自动重连（最多 5 次），也可手动重连
- 📜 底部有运行日志，方便排查问题
- 📱 可安装到主屏幕，离线也能打开页面

## 重要前提

1. **必须用 https 打开**：浏览器只在 `https://`（或 localhost）页面开放 Web Bluetooth。
2. **必须用安卓手机的 Chrome / Edge**：iPhone 的 Safari 不支持 Web Bluetooth。
3. ESP32 的 `main.py` 正在运行，且**没有被其他手机/调试 App 占用**
   （ESP32 同一时间通常只允许一个中心设备连接，nRF Connect 连着的话请先断开）。

## 部署方法（三选一）

### 方法一：GitHub Pages（推荐，免费）

1. 登录 github.com → 新建仓库（如 `ble-light`），设为 **Public**
2. 点 **Add file → Upload files**，把 `phone_control/` 目录下的**全部文件**
   （index.html、manifest.json、sw.js、三个 icon png）上传到仓库根目录，提交
3. 仓库 **Settings → Pages**：Source 选 `Deploy from a branch`，
   Branch 选 `main` / `/ (root)` → Save
4. 等 1~2 分钟，手机 Chrome 打开：`https://<你的用户名>.github.io/ble-light/`

### 方法二：其他静态托管

Netlify / Vercel / Cloudflare Pages 等任意支持 https 的静态托管，
把上面清单里的文件全部上传即可。

### 方法三：局域网（不依赖外网，可选）

给 ESP32 加一个 WiFi 网页服务直接托管这个页面（手机连 ESP32 的热点即可访问），
配合手机 Chrome 的 `chrome://flags/#unsafely-treat-insecure-origin-as-secure`
开关使用。需要的话可以在 `main.py` 基础上扩展，告诉我即可。

## 安装到手机主屏幕（推荐）

1. 手机 Chrome 打开部署好的网址
2. 点右上角 **⋮** 菜单 → **「添加到主屏幕」**（有的版本显示为**「安装应用」**）
3. 确认名称后，桌面就会出现"灯控制"图标
4. 以后点图标即可**全屏打开**，没有浏览器地址栏，和原生 App 一样；
   页面有离线缓存，没网时也能打开（控制灯本身不需要互联网，只需要蓝牙）

> 找不到菜单项？确认：① 用的是 Chrome（不是手机自带浏览器）；
> ② 网址是 https:// 开头；③ 菜单往下滑动看看。仍不行的话把 Chrome 升级到最新版。

## 使用步骤

1. 手机 Chrome 打开部署好的网址
2. 点 **🔗 连接设备** → 在弹窗里选 **MP-LED**
3. 连接成功后，用「开灯 / 关灯 / 切换」控制，灯状态会实时同步
4. 断开后重新打开页面，点「重新连接」即可（设备对象会保留）

## 常见问题

| 现象 | 原因 / 解决 |
|------|------------|
| 页面顶部提示不支持蓝牙 | 没用 https 打开，或浏览器不是安卓 Chrome/Edge |
| 扫描不到 MP-LED | ESP32 没在运行/没在广播，或被 nRF Connect 等占用，先断开其他连接 |
| 连接失败 | 同上；也可重启 ESP32 后再试 |
| 开关没反应 | 检查 `index.html` 顶部的 `SERVICE_UUID` / `CHAR_UUID` / `NAME_PREFIX` 是否与 `main.py` 一致 |
| 灯状态不同步 | 点「🔄 读取当前状态」手动刷新 |
| 安装后的应用还是旧版本 | 联网打开一次即可更新（脚本优先取网络版本）；仍不行就把 `sw.js` 里 `CACHE` 的版本号加 1 后重新上传 |

## 自定义

`index.html` 里 `<script>` 开头的三个常量与 ESP32 端一一对应，改名/改 UUID 时两边一起改：

```js
const SERVICE_UUID = '19b10000-e8f2-537e-4f6c-d104768a1214';
const CHAR_UUID    = '19b10001-e8f2-537e-4f6c-d104768a1214';
const NAME_PREFIX  = 'MP-LED';
```

改名字/图标：编辑 `manifest.json`（`name`、`short_name`、`icons`）。
更新页面文件后记得把 `sw.js` 里 `CACHE = 'ble-light-v1'` 的版本号加 1，让旧缓存失效。
