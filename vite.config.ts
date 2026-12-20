import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'

function publicAssetCheckPlugin(): Plugin {
  const virtualId = 'virtual:public-assets'
  const resolvedId = '\0' + virtualId

  return {
    name: 'public-asset-check',
    resolveId(id) {
      if (id === virtualId) return resolvedId
    },
    configureServer(server) {
      const publicDir = path.resolve(process.cwd(), 'public')
      server.watcher.add(publicDir)
      const invalidate = (file: string) => {
        if (!file.startsWith(publicDir)) return
        const mod = server.moduleGraph.getModuleById(resolvedId)
        if (mod) {
          server.moduleGraph.invalidateModule(mod)
          server.ws.send({ type: 'full-reload' })
        }
      }
      server.watcher.on('add', invalidate)
      server.watcher.on('unlink', invalidate)
    },
    load(id) {
      if (id === resolvedId) {
        const publicDir = path.resolve(process.cwd(), 'public')
        const exts = ['.jpg', '.jpeg', '.jfif', '.png', '.webp']
        const audioExts = ['.mp3', '.m4a', '.wav', '.ogg']
        const videoExts = ['.mp4', '.webm', '.mov']
        const findImage = (stem: string): string | null => {
          for (const ext of exts) {
            if (fs.existsSync(path.join(publicDir, 'images', `${stem}${ext}`))) {
              return `${stem}${ext}`
            }
          }
          return null
        }
        const findAudio = (stem: string): string | null => {
          for (const ext of audioExts) {
            if (fs.existsSync(path.join(publicDir, 'music', `${stem}${ext}`))) {
              return `${stem}${ext}`
            }
          }
          return null
        }
        const findVideo = (stem: string): string | null => {
          for (const ext of videoExts) {
            if (fs.existsSync(path.join(publicDir, 'videos', `${stem}${ext}`))) {
              return `${stem}${ext}`
            }
          }
          return null
        }

        const hasMusic =
          fs.existsSync(path.join(publicDir, 'music', 'penjaga-hati.mp3')) ||
          fs.existsSync(path.join(publicDir, 'music', 'birthday.mp3'))
        const outroMusicFile = findAudio('penjaga-hati')
        const hasOutroMusic = outroMusicFile !== null
        const outroVideoFile = findVideo('gunung') ?? findVideo('outro')
        const hasOutroVideo = outroVideoFile !== null
        const heroImageFile = findImage('hero')
        const hasHeroImage = heroImageFile !== null
        const availableMemoryFiles: Record<number, string> = {}
        const availableMemoryImages: number[] = []

        for (const n of [1, 2, 3, 4, 5, 6]) {
          const found = findImage(`memory-0${n}`) ?? findImage(`memory-${n}`)
          if (found) {
            availableMemoryImages.push(n)
            availableMemoryFiles[n] = found
          }
        }

        return [
          `export const hasBgMusic = ${JSON.stringify(hasMusic)};`,
          `export const hasOutroMusic = ${JSON.stringify(hasOutroMusic)};`,
          `export const outroMusicFile = ${JSON.stringify(outroMusicFile)};`,
          `export const hasOutroVideo = ${JSON.stringify(hasOutroVideo)};`,
          `export const outroVideoFile = ${JSON.stringify(outroVideoFile)};`,
          `export const hasHeroImage = ${JSON.stringify(hasHeroImage)};`,
          `export const heroImageFile = ${JSON.stringify(heroImageFile)};`,
          `export const availableMemoryImages = ${JSON.stringify(availableMemoryImages)};`,
          `export const availableMemoryFiles = ${JSON.stringify(availableMemoryFiles)};`,
        ].join('\n')
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  base: '/',
  plugins: [
    react(),
    tailwindcss(),
    publicAssetCheckPlugin(),
  ],
})
