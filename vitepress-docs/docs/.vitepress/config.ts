import { defineConfig } from 'vitepress'
import { zh } from './zh'
import { en } from './en'

export default defineConfig({
  title: "ShotMail Docs",
  description: 'ShotMail 闪邮箱 · 多域名临时邮箱 | Self-hosted temporary email on Cloudflare',
  lang: 'zh-CN',
  lastUpdated: true,
  locales: {
    zh: { label: '简体中文', ...zh },
    en: { label: 'English', ...en }
  },
  head: [
    ['link', { rel: 'icon', type: 'image/png', href: '/logo.png' }],
    ['meta', { name: 'theme-color', content: '#5f67ee' }],
    ['meta', { name: 'robots', content: 'index, follow' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:locale', content: 'zh_CN' }],
    ['meta', { property: 'og:locale:alternate', content: 'en_US' }],
    ['meta', { property: 'og:title', content: 'ShotMail 闪邮箱 · 使用与部署指南' }],
    ['meta', { property: 'og:description', content: '在 Cloudflare 上部署 ShotMail 闪邮箱，使用多域名收信、本地验证码提取、地址过期和 Telegram 通知。' }],
    ['meta', { property: 'og:site_name', content: 'ShotMail' }],
    ['meta', { property: 'og:image', content: 'https://shotmail-study.pages.dev/logo.png' }],
    ['meta', { property: 'og:url', content: 'https://shotmail-study.pages.dev' }],
    ['meta', { name: 'twitter:card', content: 'summary' }],
    ['meta', { name: 'twitter:title', content: 'ShotMail 闪邮箱 · 使用与部署指南' }],
    ['meta', { name: 'twitter:description', content: 'ShotMail 闪邮箱支持多域名收信、验证码提取和 Telegram 通知。' }],
    ['meta', { name: 'twitter:image', content: 'https://shotmail-study.pages.dev/logo.png' }],
    ['link', { rel: 'alternate', hreflang: 'zh-Hans', href: 'https://shotmail-study.pages.dev/zh/' }],
    ['link', { rel: 'alternate', hreflang: 'en', href: 'https://shotmail-study.pages.dev/en/' }],
    ['link', { rel: 'alternate', hreflang: 'x-default', href: 'https://shotmail-study.pages.dev/zh/' }],
  ],
  sitemap: {
    hostname: 'https://shotmail-study.pages.dev',
    transformItems(items) {
      return items.filter((item) => !item.url.includes('migration'))
    }
  },
  themeConfig: {
    logo: { src: '/logo.png', width: 24, height: 24 },
    search: { provider: 'local' },
    socialLinks: [
      {
        icon: 'discord',
        link: 'https://discord.gg/dQEwTWhA6Q'
      },
      {
        icon: {
          svg: '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 448 512"><path d="M446.7 98.6l-67.6 318.8c-5.1 22.5-18.4 28.1-37.3 17.5l-103-75.9l-49.7 47.8c-5.5 5.5-10.1 10.1-20.7 10.1l7.4-104.9l190.9-172.5c8.3-7.4-1.8-11.5-12.9-4.1L117.8 284L16.2 252.2c-22.1-6.9-22.5-22.1 4.6-32.7L418.2 66.4c18.4-6.9 34.5 4.1 28.5 32.2z" fill="currentColor"></path></svg>'
        },
        link: 'https://t.me/dawn_shotmail'
      },
      {
        icon: 'github',
        link: 'https://github.com/CZUtwit/shotmail'
      }
    ]
  }
})
