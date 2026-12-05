const fs = require('fs')
const vm = require('vm')
const path = require('path')

const run = (file, body, url, reply) => {
  const src = fs.readFileSync(path.join(__dirname, file), 'utf8')
  const hits = []
  const store = {
    console: { log() {} },
    process: {
      exit: function () {
        throw new Error('__exit__')
      }
    },
    JSON: JSON,
    Math: Math,
    String: String,
    Object: Object,
    Array: Array,
    Number: Number,
    $request: { url: url || '' },
    $response: { body: body, headers: {} },
    $done: function (o) {
      hits.push(o)
    },
    $httpClient: {
      get: function (o, cb) {
        if (typeof cb !== 'function') return
        if (reply) cb(null, { body: JSON.stringify(reply) })
        else cb(new Error('offline'), null, null)
      }
    },
    $persistentStore: { read: () => null, write: function () {} }
  }
  const ctx = vm.createContext(store)
  try {
    vm.runInContext(src, ctx, { timeout: 3000 })
  } catch (e) {
    if (e.message !== '__exit__') throw e
  }
  return hits
}

let failures = 0
const check = (label, cond) => {
  if (cond) console.log('  pass', label)
  else {
    failures++
    console.log('  FAIL', label)
  }
}

console.log('Alipan')
{
  const body = JSON.stringify({ data: { bannerList: [{ a: 1 }], fileList: [{ name: 'x' }], adInfo: { k: 1 }, title: '首页' } })
  const r = run('Alipan.js', JSON.stringify({ data: { bannerList: [{ a: 1 }], fileList: [{ name: 'x' }], adInfo: { k: 1 }, title: '首页' }, title: '首页' }))
  const o = JSON.parse(r[0].body)
  check('keeps data', o.data.fileList.length === 1 && o.data.title === '首页')
  
  check('keeps title', o.title === '首页')
  check('drops adInfo', !o.data.adInfo)
}

console.log('JingDong')
{
  const body = JSON.stringify({ code: 0, data: { list: [{ sku: 1, ad: true }, { sku: 2 }], adInfo: { x: 1 }, banner: 1, title: 't' } })
  const o = JSON.parse(run('JingDong.js', body)[0].body)
  check('keeps normal item', o.data.list.length === 1 && o.data.list[0].sku === 2)
  check('drops adInfo', !o.data.adInfo)
  check('drops banner', !o.data.banner)
  check('keeps title', o.data.title === 't')
}

console.log('JingDong.price')
{
  const page = '<html><body><a href="https://item.m.jd.com/product/100012043978.html">x</a></body></html>'
  const online = run('JingDong.price.js', page, 'https://item.m.jd.com/product/100012043978.html', { data: [{ price: 99 }, { price: 129 }] })
  check('inserts price bar', online.length === 1 && /历史成交价 99\.00 ~ 129\.00/.test(online[0].body))
}

console.log('MeiTuan')
{
  const body = JSON.stringify({ code: 200, message: 'ok', data: { moduleList: [{ name: '推荐位', items: [] }, { name: '美食', items: [{ id: 1 }] }], banner: [], x: { adInfo: 1 }, defaultWord: '火锅' } })
  const o = JSON.parse(run('MeiTuan.js', body, 'https://apimobile.meituan.com/group/v1/deal/searchpage/defaultword')[0].body)
  check('keeps code/msg', o.code === 200 && o.message === 'ok')
  check('drops ad module', !o.data.moduleList.some((m) => m.name === '推荐位'))
  check('keeps normal module', o.data.moduleList.some((m) => m.name === '美食'))
  check('drops banner', !('banner' in o.data))
  check('keeps defaultWord', o.data.defaultWord === '火锅')
  const sp = run('MeiTuan.js', '{"code":200}', 'https://mop.meituan.com/api/entryModule/startupPicture')
  check('startup empty', JSON.parse(sp[0].body).data.pictureList.length === 0)
}

console.log('CloudMusic')
{
  check('ad path blocked', run('CloudMusic.js', '', 'https://interface3.music.163.com/eapi/ad/list').length === 1)
  check('song url untouched', JSON.stringify(run('CloudMusic.js', '', 'https://music.163.com/api/song/enhance/player/url')) === '[{}]')
}

console.log('WeiBo')
{
  const body = JSON.stringify({
    header: { data: { items: [{ data: { mblogtypename: '广告' } }, { data: { text: 'normal' } }] }, insert_data: { a: 1 } },
    items: [{ data: { promotion: { id: 3 } } }, { data: { text: 'keep' } }],
    pageHeader: { banner: 1 }
  })
  const o = JSON.parse(run('WeiBo.js', body)[0].body)
  check('header ad removed', o.header.data.items.length === 1)
  check('insert_data removed', !('insert_data' in o.header))
  check('items ad removed', o.items.length === 1 && o.items[0].data.text === 'keep')
  check('pageHeader cleared', JSON.stringify(o.pageHeader) === '{}')
}

console.log(failures ? 'FAILURES: ' + failures : 'ALL PASS')
process.exit(failures ? 1 : 0)
