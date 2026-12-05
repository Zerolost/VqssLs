// 自维护，替代已下线的 loon.103516.xyz
// 网易云音乐：推广与广告接口净化，不触碰 VIP 与版权相关数据

const url = ($request && $request.url) || ''

const AD_PATH = ['/ad', '/ads', '/side-bar', '/delivery/', '/yunbei/account/entrance', '/redpoint', '/musiciansaid', '/fans-group', '/recommend/get', '/discovery/recommend', '/entrance']

const KEEP_PATH = ['/song/url', '/song/detail', '/song/chorus', '/song/enhance', '/playlist', '/playermode', '/vipauth', '/user/account', '/dailysign', '/resource/', '/artist/top/song']

const hit = (list, s) => list.some((x) => s.indexOf(x) >= 0)

const isAd = url.indexOf('music.163.com/') > 0 && !hit(KEEP_PATH, url) && hit(AD_PATH, url)

if (isAd) {
  $done({
    response: {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: '{"code":200,"data":{},"result":{}}'
    }
  })
} else {
  $done({})
}
