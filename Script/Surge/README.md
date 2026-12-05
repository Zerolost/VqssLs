# Surge 脚本（自维护）

替代已下线的 `loon.103516.xyz`，原先 21 条重写全部指向这个域名，解析为 NXDOMAIN
后被劫持到 `198.18.x`，每个请求都刷 `Empty DNS answer` 且脚本实际不可用。

## 文件

| 脚本 | 用途 | 原路径 |
| --- | --- | --- |
| `Alipan.js` | 阿里云盘首页推广模块净化 | `/Script/Alipan/Alipan.js` |
| `JingDong.js` | 京东接口商业化字段清理 | `/Script/CommonScript/replace-body.js` |
| `JingDong.price.js` | 京东商品页历史价标签（数据源失败静默跳过） | `/Script/JingDong/JingDong.price.js` |
| `MeiTuan.js` | 美团首页 / 搜索 / 购物车 / 个人中心 / 启动图去广告 | `/Script/MeiTuan/MeiTuan.js` |
| `CloudMusic.js` | 网易云推广埋点清理（不触碰 VIP 与版权） | `/Script/NeteaseMusic/CloudMusic.vip.js` |
| `WeiBo.js` | 微博发现页与热搜去广告 | `/Script/WeiBo/WeiBo.ads.js` |

## 约束

- 不使用 `#!key=value` 元数据行，避免被当成脚本参数
- 只做 JSON 结构裁剪，解析失败一律 `$done({})` 原样放行，不会让 App 白屏
- 白名单优先：只删明确的广告/推广键，保留业务数据字段
- `CloudMusic.js` 是 http-request 类型，只拦截明显广告接口并返回 `{}`，不动 `/song/url`、`/vipauth` 等

## 本地验证

```bash
node _test.js
```

## 引用

`https://raw.githubusercontent.com/Zerolost/VqssLs/main/Script/Surge/<名字>.js`
