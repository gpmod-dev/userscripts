// ==UserScript==
// @name        lospec.com / gp-mod palette download link
// @namespace   Violentmonkey Scripts
// @match       https://lospec.com/palette-list
// @match       https://lospec.com/palette-list/*
// @grant       GM_addStyle
// @version     1.2
// @author      -
// @description 5/22/2023, 3:12:48 PM
// @icon        https://www.google.com/s2/favicons?sz=64&domain=garticphone.com
// @downloadURL https://gpmod-dev.github.io/userscripts/lospec.gppal.user.js
// ==/UserScript==

'use strict';

GM_addStyle(`
article.palette h1 { margin-right: calc(114px + 5px); }
.gp-download-btn_ { top: 0; right: 40px; }
`)

const IS_PALETTE_PAGE = !/\/palette-list(\/tag\/|$)/.test(location.pathname)
const GP_LINK_LABEL = `gp-mod  ${IS_PALETTE_PAGE ? '' : '.'}GPPAL`
const GP_DOWNLOAD_BTN_ICON = '<svg xmlns="http://www.w3.org/2000/svg" fill="#fff" viewBox="0 0 512 512"><path d="M204.3 5C104.9 24.4 24.8 104.3 5.2 203.4c-37 187 131.7 326.4 258.8 306.7 41.2-6.4 61.4-54.6 42.5-91.7-23.1-45.4 9.9-98.4 60.9-98.4h79.7c35.8 0 64.8-29.6 64.9-65.3C511.5 97.1 368.1-26.9 204.3 5zM96 320c-17.7 0-32-14.3-32-32s14.3-32 32-32 32 14.3 32 32-14.3 32-32 32zm32-128c-17.7 0-32-14.3-32-32s14.3-32 32-32 32 14.3 32 32-14.3 32-32 32zm128-64c-17.7 0-32-14.3-32-32s14.3-32 32-32 32 14.3 32 32-14.3 32-32 32zm128 64c-17.7 0-32-14.3-32-32s14.3-32 32-32 32 14.3 32 32-14.3 32-32 32z"/></svg>'

let hexLink, gpLink

if (IS_PALETTE_PAGE) {
  initPalettePage()
} else {
  initPalettesPage()
}

function initPalettePage() {
  buildGPItem()
}

function initPalettesPage() {
  document.addEventListener('click', downloadMenuClickHandler)

  const palettes = document.querySelectorAll('.palettes-container > .palette')
  Array.from(palettes).forEach((p) => {
    handlePaletteElem(p)
  })

  const targetNode = document.querySelector('.palettes-container')

  const observer = new MutationObserver((mutationList, observer) => {
    for (const mutation of mutationList) {
      if (mutation.type === 'childList') {
        mutation.addedNodes.forEach((elem) => {
          if (elem.matches('article.palette')) {
            handlePaletteElem(elem)
          }
        })
      }
    }
  })
  observer.observe(targetNode, { childList: true })
}

function handlePaletteElem(elem) {
  const downloadBtn = elem.querySelector('.download')
  if (!downloadBtn) return

  const gpDownloadBtn = document.createElement('button')
  gpDownloadBtn.className = downloadBtn.className
  gpDownloadBtn.classList.add('gp-download-btn_')
  gpDownloadBtn.innerHTML = GP_DOWNLOAD_BTN_ICON
  gpDownloadBtn.dataset.tooltip = 'Download gp-mod palette'

  gpDownloadBtn.addEventListener('click', (e) => {
    const paletteName = downloadBtn.dataset.palette
    const url = `${location.origin}/palette-list/${paletteName}.hex`
    downloadPalette(url)
  })

  downloadBtn.after(gpDownloadBtn)
}

function downloadMenuClickHandler(e) {
  if (e.target.className !== 'download') return

  if (gpLink) {
    gpLink.href = hexLink.href
  } else {
    buildGPItem()
  }
}

function downloadPalette(hexURL) {
  fetch(hexURL)
    .then((res) => res.blob())
    .then((blob) => {
      const b = new Blob([blob])
      const url = window.URL.createObjectURL(b)

      const [, filename] = hexURL.match(/^.+\/(.+)\..+$/) ?? []

      const a = document.createElement('a')
      a.download = `${filename}.gppal`
      a.href = url
      a.click()

      window.URL.revokeObjectURL(url)
    })
}

function buildGPItem() {
  const menu = document.querySelector('#download-menu')

  hexLink = document.querySelector('#download-hex')
  const hexItem = hexLink.parentElement

  const gpItem = hexItem.cloneNode(true)
  gpItem.style.flexGrow = '0'

  gpLink = gpItem.querySelector(':scope > a')
  gpLink.id = 'download-gppal'
  gpLink.childNodes[0].textContent = GP_LINK_LABEL
  gpLink.addEventListener('click', (e) => {
    e.preventDefault()
    e.stopPropagation()

    downloadPalette(gpLink.href)

    if (!IS_PALETTE_PAGE) {
      closeMenu(menu)
    }
  })

  hexItem.after(gpItem)
}

function closeMenu(elem) {
  elem.style.display = 'none'
}
