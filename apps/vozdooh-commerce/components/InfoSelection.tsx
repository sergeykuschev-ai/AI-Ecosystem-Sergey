import { InfoLink } from './InfoPage'
import { availableCollections, collectionPath } from '../src/catalog/collections'
import { productPresentation } from '../src/catalog/presentation'
import { getCatalogRepository } from '../src/catalog/source'
import { withValidImages } from '../src/catalog/validImages'

/** Optional navigation: catalog failures must not hide delivery information. */
export async function InfoSelection() {
  let collection
  try {
    const products = await withValidImages(await (await getCatalogRepository()).list())
    collection = availableCollections(products).find(item => item.slug === 'vozdooh-selection')
  } catch {
    return null
  }
  if (!collection) return null

  return (
    <section className="infoSection">
      <h2>С чего начать выбор аромата</h2>
      <ul className="infoList">
        {collection.products.slice(0, 4).map(product => {
          const display = productPresentation(product)
          return <li key={product.trade.sku}><InfoLink href={`/catalog/${product.editorial.slug}`}>{[product.trade.brand, display.title, display.subtitle].filter(Boolean).join(' · ')}</InfoLink></li>
        })}
      </ul>
      <p><InfoLink href={collectionPath(collection.slug)}>Вся подборка VOZDOOH</InfoLink></p>
    </section>
  )
}
