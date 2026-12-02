import { NextResponse, type NextRequest } from 'next/server'
import { catalogPaginationPolicy } from './src/seo/catalogPolicy'

const legacyRedirects = new Map<string, string>([
  ['/kontakty.html', '/contacts'],
  ['/aromaty-dlya-doma/aromaticheskie-svechi', '/categories/candles'],
  ['/dostavka.html', '/delivery'],
  ['/decor-classic-diffuzor-aramara-250ml.html', '/catalog/culti-decor-aramara-250'],
  ['/vellutier-svecha-bolshaya-vecherniy-tost-515gr-midnight-toast.html', '/catalog/vellutier-midnight-toast-515'],
  ['/aromaty-dlya-doma/aromatizaciya-biznesa/apparat-dlya-aromatizacii-pomeshcheniy-aromagroup-dispenser-liquid-pro.html', '/catalog/aromagroup-dispenser-liquid-pro'],
  ['/aromaty-dlya-doma/aromaty-dlya-avtomobilya/vinove/aromatizator-dlya-avtomobilya-vinove-leather-espresso-korichnevaya-koja-indianapolis-indianapolis.html', '/catalog/vinove-indianapolis-leather-espresso'],
  ['/aromaty-dlya-doma/na-vyvod/keramicheskaya-vaza-dlya-aromapopurri-christian-tortu.html', '/catalog/christian-tortu-potpourri-vase'],
  ['/aromaty-dlya-doma/aromaticheskie-diffuzory-s-palochkami/cultimilano/refil-dlya-zapravki-diffuzora-the-1000ml.html', '/catalog/culti-the-refill-1000'],
  ['/aromaty-dlya-doma/aromaticheskie-diffuzory-s-palochkami/culti-milano/stile-classic-diffuzor-supreme-amber-250ml.html', '/catalog/culti-stile-supreme-amber-250'],
  ['/aromaty-dlya-doma', '/catalog'],
  ['/aromaty-dlya-doma/aromaty-dlya-avtomobilya/vinove', '/brands/vinove'],
  ['/aromaty-dlya-doma/aromaticheskie-svechi/vellutier', '/brands/vellutier'],
])

/** Exact legacy pages and catalog pagination only; commerce is excluded. */
export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  const exactPath = pathname.endsWith('/') ? pathname.slice(0, -1) : pathname
  const legacy = legacyRedirects.get(exactPath)
  if (legacy && (request.method === 'GET' || request.method === 'HEAD')) {
    // Trusted canonical origin deliberately ignores request Host and every legacy query.
    const response = NextResponse.redirect(new URL(legacy, 'https://vozdooh27.ru'), 301)
    response.headers.set('Referrer-Policy', 'no-referrer')
    return response
  }
  if (request.nextUrl.pathname !== '/catalog') return NextResponse.next()
  const policy = catalogPaginationPolicy(request.nextUrl.searchParams.getAll('page'))
  if (policy === 'normalize') {
    const url = request.nextUrl.clone()
    url.searchParams.delete('page')
    return NextResponse.redirect(url, 308)
  }
  if (policy === 'missing') return new NextResponse('<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Страница каталога не найдена — VOZDOOH</title><body><main><h1>Страница каталога не найдена</h1><p>Все товары показаны в одном каталоге.</p><a href="/catalog">Открыть каталог VOZDOOH</a></main></body></html>', { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex, follow', 'Cache-Control': 'no-store' } })
  return NextResponse.next()
}

export const config = { matcher: ['/catalog', '/kontakty.html', '/aromaty-dlya-doma/aromaticheskie-svechi', '/dostavka.html', '/decor-classic-diffuzor-aramara-250ml.html', '/vellutier-svecha-bolshaya-vecherniy-tost-515gr-midnight-toast.html', '/aromaty-dlya-doma/aromatizaciya-biznesa/apparat-dlya-aromatizacii-pomeshcheniy-aromagroup-dispenser-liquid-pro.html', '/aromaty-dlya-doma/aromaty-dlya-avtomobilya/vinove/aromatizator-dlya-avtomobilya-vinove-leather-espresso-korichnevaya-koja-indianapolis-indianapolis.html', '/aromaty-dlya-doma/na-vyvod/keramicheskaya-vaza-dlya-aromapopurri-christian-tortu.html', '/aromaty-dlya-doma/aromaticheskie-diffuzory-s-palochkami/cultimilano/refil-dlya-zapravki-diffuzora-the-1000ml.html', '/aromaty-dlya-doma/aromaticheskie-diffuzory-s-palochkami/culti-milano/stile-classic-diffuzor-supreme-amber-250ml.html', '/aromaty-dlya-doma', '/aromaty-dlya-doma/aromaty-dlya-avtomobilya/vinove', '/aromaty-dlya-doma/aromaticheskie-svechi/vellutier'] }
