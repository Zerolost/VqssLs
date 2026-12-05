// 自维护，替代已下线的 loon.103516.xyz
// 美团：首页、搜索、购物车、个人中心、启动图去广告

const KEEP = ['indextab', 'defaultword', 'hotwordlist', 'searchword']

const DROP = ['banner', 'banners', 'ad', 'ads', 'adid', 'ad_id', 'adinfo', 'ad_info', 'adlist', 'ad_list', 'adwrapper', 'adwrapperresponse', 'ad_v2', 'adjson', 'admanager', 'exposure', 'exposureinfo', 'tracking', 'marketing', 'market', 'marketingid', 'promotion', 'promotions', 'promotiondata', 'operation', 'operations', 'operationbanner', 'recom', 'recommend', 'recommends', 'recommendword', 'hotword', 'hotwords', 'placeholder', 'assist', 'horn', 'hornconfig', 'horn_config', 'horncontent', 'splash', 'startup', 'startimage', 'startupimage', 'startapp', 'popup', 'popups', 'floatlayer', 'float_layer', 'cornerinfo', 'reddot', 'redpacket', 'redpackets', 'lottery', 'lotteries', 'task', 'tasks', 'signin', 'checkin']

const BAD_NAME = ['广告', '推广', '推荐位', '开屏', '弹窗', '运营位', '活动入口']

const BAD_TYPE = ['ad', 'ads', 'adv', 'advert', 'promotion', 'promo', 'marketing', 'banner', 'splash', 'horn']

const isAdKey = (k) => {
  const kk = k.toLowerCase()
  return KEEP.indexOf(kk) < 0 && DROP.indexOf(kk) >= 0
}

const looksAd = (o) => {
  const f = o.ad || o.isAd || o.is_ad || o.adType
  if (f === true || f === 1 || f === '1' || f === 'ad' || f === 'true') return true
  const t = String(o.type || o.itemType || o.cardType || o.layoutType || o.template || '').toLowerCase()
  if (BAD_TYPE.indexOf(t) >= 0) return true
  const n = String(o.name || o.title || o.moduleName || '')
  return BAD_NAME.some((w) => n.indexOf(w) >= 0)
}

const clean = (node, depth, removed) => {
  if (!node || typeof node !== 'object' || depth > 14) return
  if (Array.isArray(node)) {
    for (let i = node.length - 1; i >= 0; i--) {
      const it = node[i]
      if (it && typeof it === 'object') {
        if (looksAd(it)) {
          node.splice(i, 1)
          removed.push('item')
        } else {
          clean(it, depth + 1, removed)
        }
      }
    }
    return
  }
  for (const k of Object.keys(node)) {
    if (isAdKey(k)) {
      node[k] = undefined
      removed.push(k)
    } else {
      const v = node[k]
      if (v && typeof v === 'object') clean(v, depth + 1, removed)
    }
  }
}

const raw = $response.body
const url = ($request && $request.url) || ''
const removed = []

if (/startupPicture/i.test(url)) {
  $done({ body: JSON.stringify({ code: 200, msg: 'ok', data: { sourceList: [], pictureList: [] } }) })
} else {
  let obj = null
  if (raw) {
    try {
      obj = JSON.parse(raw)
    } catch (e) {
      obj = null
    }
  }

  if (obj) clean(obj, 0, removed)

  if (obj && removed.length > 0) {
    $done({ body: JSON.stringify(obj) })
  } else {
    $done({})
  }
}
