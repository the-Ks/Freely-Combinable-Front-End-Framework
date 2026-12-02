/* global fetch */
/**
 * 浏览器端成品导出入口：收集当前源码 → 交给 builder 固化配置 → 打成 zip 下载。
 *
 * 只在框架演示工程里存在；导出的成品会把本目录整体剔除。
 */

import JSZip from 'jszip'
import indexHtmlRaw from '/index.html?raw'
import viteConfigRaw from '/vite.config.js?raw'
import packageJsonRaw from '/package.json?raw'
import editorConfigRaw from '/.editorconfig?raw'
import prettierConfigRaw from '/.prettierrc.json?raw'
import gitignoreRaw from '/.gitignore?raw'
import eslintConfigRaw from '/eslint.config.js?raw'
import { buildEjectedProject } from './builder'

/**
 * .env 文件会被 Vite 以 403 拦截，不能直接 ?raw 读取；
 * 这里按当前运行环境重新拼一份，builder 再改端口与标题。
 */
const envDevelopmentRaw = `# 开发环境
VITE_APP_ENV = 'development'
VITE_APP_PORT = 1024
VITE_APP_BASE_API = '${import.meta.env.VITE_APP_BASE_API || '/prod-api'}'
VITE_APP_TITLE = '前端框架'

# 是否启用框架自带的 Mock 演示服务（默认开启，零外部依赖）
VITE_APP_MOCK = '${import.meta.env.VITE_APP_MOCK || 'true'}'
VITE_APP_SERVER = '${import.meta.env.VITE_APP_SERVER || 'http://localhost:8080'}'
`

const envProductionRaw = `# 生产环境
VITE_APP_ENV = 'production'
VITE_APP_BASE_API = ''
VITE_APP_SERVER = '${import.meta.env.VITE_APP_SERVER || 'http://localhost:8080'}'
VITE_APP_TITLE = '前端框架'
`

/** 需要打进成品的源码文本；生成器目录也会被 glob 到，由 builder 负责剔除 */
const sourceLoaders = import.meta.glob('/src/**/*.{vue,js,scss,css,json,md}', {
  query: '?raw',
  import: 'default'
})

const mockLoaders = import.meta.glob('/mock/**/*.js', {
  query: '?raw',
  import: 'default'
})

const fontUrls = import.meta.glob('/src/assets/fonts/*.woff2', {
  query: '?url',
  import: 'default',
  eager: true
})

async function collectSources() {
  const entries = await Promise.all(
    Object.entries(sourceLoaders).map(async ([path, loader]) => {
      const text = await loader()
      return [path.replace(/^\//, ''), text]
    })
  )
  return Object.fromEntries(entries)
}

async function collectMock() {
  const entries = await Promise.all(
    Object.entries(mockLoaders).map(async ([path, loader]) => {
      const text = await loader()
      return [path.replace(/^\//, ''), text]
    })
  )
  return Object.fromEntries(entries)
}

async function collectBinaries() {
  const binaries = {}

  // 圆体字体是登录页与全局排版的一部分，按二进制原样带走
  await Promise.all(
    Object.entries(fontUrls).map(async ([path, url]) => {
      try {
        const res = await fetch(url)
        if (!res.ok) return
        binaries[path.replace(/^\//, '')] = new Uint8Array(await res.arrayBuffer())
      } catch {
        /* 取不到字体时降级为系统字体，不阻断导出 */
      }
    })
  )

  // 登录页 LOGO
  try {
    const res = await fetch(`${import.meta.env.BASE_URL || '/'}logo.svg`)
    if (res.ok) binaries['public/logo.svg'] = await res.text()
  } catch {
    /* builder 会补一个默认 LOGO */
  }

  return binaries
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.style.display = 'none'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}

/**
 * 按当前配置生成一套独立前端并触发下载。
 * @param {object} config 当前框架配置
 * @returns {Promise<{filename:string,fileCount:number,bytes:number,summary:object}>}
 */
export async function ejectCurrentProject(config) {
  const generatedAt = new Date()
  const [sources, mock, binaries] = await Promise.all([collectSources(), collectMock(), collectBinaries()])

  const rootFiles = {
    'index.html': indexHtmlRaw,
    'vite.config.js': viteConfigRaw,
    'package.json': packageJsonRaw,
    '.env.development': envDevelopmentRaw,
    '.env.production': envProductionRaw,
    '.editorconfig': editorConfigRaw,
    '.prettierrc.json': prettierConfigRaw,
    '.gitignore': gitignoreRaw,
    'eslint.config.js': eslintConfigRaw
  }

  const project = buildEjectedProject({
    files: { ...sources, ...mock },
    rootFiles,
    binaries,
    config,
    generatedAt
  })

  const zip = new JSZip()
  const folder = zip.folder(project.projectName)
  Object.entries(project.files).forEach(([path, content]) => {
    folder.file(path, content)
  })

  const blob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
    platform: 'UNIX'
  })

  const filename = `${project.projectName}.zip`
  downloadBlob(blob, filename)

  return {
    filename,
    fileCount: project.fileCount,
    bytes: blob.size,
    summary: project.summary
  }
}
