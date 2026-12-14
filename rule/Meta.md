# Meta 全家桶分流规则

56 条规则：52 条域名后缀、1 条精确域名、3 条 ASN。覆盖 Facebook、Instagram、Threads、Messenger、WhatsApp、Meta AI、Muse、Llama、Quest/Oculus、Business、广告及部分历史服务端点。它是服务分流清单，不是去广告清单，也不穷举全部注册域名。

## 引用

Surge：

```ini
[Rule]
RULE-SET,https://raw.githubusercontent.com/Zerolost/VqssLs/main/rule/Surge/Meta.list,PROXY
```

Loon：

```ini
[Rule]
RULE-SET,https://raw.githubusercontent.com/Zerolost/VqssLs/main/rule/Loon/Meta.lsr,PROXY
```

Quantumult X：

```ini
[filter_remote]
https://raw.githubusercontent.com/Zerolost/VqssLs/main/rule/Qx/Meta.list, tag=Meta, force-policy=proxy, enabled=true
```

将示例策略替换为配置中实际存在的策略组。Surge/Loon 规则集不含策略，Quantumult X 文件默认使用 `proxy`。

## 范围与限制

- 域名后缀覆盖主域及所有子域，包括 Graph API、Business、登录和大部分 CDN；Threads 新旧入口 `threads.com`、`threads.net` 均保留。
- IP 兜底使用 AS32934、AS63293、AS11917，依赖客户端 ASN 数据库，不是实时 BGP 查询，也不是所有 Meta 企业网络的穷举。`no-resolve` 不会强制为未解析域名查询 DNS。
- 不使用 `facebook` 关键词；不收整个 Akamai、AWS、Cloudflare、Zendesk 共享域或共享地址池。Akamai 仅保留精确主机 `fbcdn-a.akamaihd.net`。
- 若保留追踪拦截，把专门的广告/追踪拒绝规则放在前面。把本清单放在一般直连、GEOIP 和 FINAL 之前。内容与追踪共用域名时，无法单凭后缀细分。
- WhatsApp/Messenger 通话可能采用对端 IP、动态端口和 UDP。域名与 ASN 不能保证全部 P2P 流量经代理，还取决于客户端接管、代理 UDP 能力及应用隐私设置。
- Quest、Horizon、Portal 和眼镜的许多账号与帮助入口由根域覆盖，但不保证所有第三方游戏、商店支付、连接器或硬件功能完整可用。
- Workplace 等历史域名为兼容保留，不代表服务仍在运营。历史归属和应用关联不等于每项当前都是必需请求。
- 静态格式、重复、转换一致性和域名匹配边界已检查；没有在三个客户端实际解析或实测登录、支付、通话。不保证未来域名变化后无遗漏。

## 主要资料

官方资料用于确认产品及网络范围，Netify 用于应用域名分类，社区规则只补充传统兼容端点；不把社区列表中的每个保护性注册域、错拼或涨粉站全部合并。

- [Meta Peering：AS32934 与 AS63293](https://www.meta.com/peering)
- [Facebook AS-SET / WhatsApp 网络关联](https://bgp.tools/as-set/AS-FACEBOOK)
- [Threads 从 .net 迁移到 .com](https://about.fb.com/news/2025/04/new-features-threads-web-experience/)
- [Meta AI / Muse](https://ai.meta.com/muse/)、[Llama](https://www.llama.com/)
- [Facebook](https://www.netify.ai/resources/applications/facebook)、[Instagram](https://www.netify.ai/resources/applications/instagram)、[Messenger](https://www.netify.ai/resources/applications/facebook-messenger)、[WhatsApp](https://www.netify.ai/resources/applications/whatsapp)
- [Meta 辅助域与 Conversions API Gateway](https://www.netify.ai/resources/applications/meta)、[广告端点](https://www.netify.ai/resources/applications/meta-ads)
- [Oculus](https://www.netify.ai/resources/applications/oculus)、[Quest 企业网络要求](https://work.meta.com/help/278069664862989)
- [Workplace 历史网络域名](https://www.facebook.com/help/workplace/232024804018680)
- [社区兼容域名候选](https://github.com/blackmatrix7/ios_rule_script/blob/master/rule/Surge/Facebook/Facebook.list)、[Meta 规则候选](https://github.com/MetaCubeX/meta-rules-dat/blob/meta/geo/geosite/classical/meta.yaml)
- [Surge 规则集](https://manual.nssurge.com/rules/ruleset.html)、[IP 规则](https://manual.nssurge.com/rules/ip.html)

旧 `VqssLs_Facebook`、独立 Instagram 和 Muse 规则不变；同时使用时需自行确定策略顺序。
