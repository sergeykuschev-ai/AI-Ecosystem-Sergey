import Image from 'next/image'
import type { CatalogProduct } from '../../src/catalog/contracts'
import { catalogImage, productPresentation } from '../../src/catalog/presentation'
import { holidayPriceBand } from '../../src/catalog/holidayCampaign'
import { ProductCard } from '../ProductCard'
import styles from './holiday.module.css'

export function HolidayCampaign({ products, hero }: { products: CatalogProduct[]; hero: CatalogProduct }) {
  const isXmasSet = hero.editorial.slug === 'teatro-xmas-gift-set' && hero.trade.sku === 'CAPP-XMTFU'
  const image = isXmasSet ? '/campaign/holiday-2026/teatro-xmas.webp' : catalogImage(hero)!
  return <>
    <a className={styles.seasonLink} href="#holiday-gifts">Подарки к Новому году →</a>
    <section className={styles.hero} aria-labelledby="holiday-title">
      <div className={styles.copy}>
        <p className={styles.eyebrow}>Новогодняя подборка VOZDOOH</p>
        <h1 id="holiday-title">Подарки к Новому году</h1>
        <p className={styles.description}>Свечи, диффузоры и подарочные наборы в наличии.</p>
        <a className={styles.cta} href="#holiday-gifts">Выбрать подарок</a>
      </div>
      <div className={styles.art}>
        <a className={styles.product} href={`/catalog/${hero.editorial.slug}`}>
          <span className={isXmasSet ? `${styles.photo} ${styles.cutout}` : styles.photo}><Image src={image} alt={hero.trade.name} fill sizes="(max-width: 760px) 80vw, 36vw" priority /></span>
          <span className={styles.caption}>{isXmasSet ? 'TEATRO · Новогодний подарочный набор' : `${hero.trade.brand} · ${productPresentation(hero).title}`}</span>
        </a>
      </div>
    </section>
    <section id="holiday-gifts" className={styles.gifts} aria-labelledby="holiday-gifts-title" tabIndex={-1}>
      <h2 id="holiday-gifts-title">Подарки к зимним праздникам</h2>
      <p>Форматы и цены — из текущего каталога.</p>
      <fieldset className={styles.filters}>
        <legend>Выберите бюджет подарка</legend>
        <input type="radio" name="holiday-budget" id="holiday-all" value="all" defaultChecked /><label htmlFor="holiday-all">Все</label>
        <input type="radio" name="holiday-budget" id="holiday-low" value="low" /><label htmlFor="holiday-low">До 6 000 ₽</label>
        <input type="radio" name="holiday-budget" id="holiday-middle" value="middle" /><label htmlFor="holiday-middle">Больше 6 000 до 12 000 ₽</label>
        <input type="radio" name="holiday-budget" id="holiday-high" value="high" /><label htmlFor="holiday-high">Больше 12 000 ₽</label>
        <div className={`catalogGrid ${styles.grid}`}>
          {products.map((product, index) => <div key={product.editorial.slug} data-band={holidayPriceBand(product.trade.price!)}>
            <ProductCard product={product} index={index} />
          </div>)}
        </div>
        {(['low', 'middle', 'high'] as const).map(band => !products.some(p => holidayPriceBand(p.trade.price!) === band) &&
          <p key={band} className={styles.empty} data-empty={band}>В этом бюджете сейчас нет подарков из подборки.</p>)}
      </fieldset>
    </section>
  </>
}
