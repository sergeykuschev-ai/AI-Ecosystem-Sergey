'use client'

import { useEffect, useRef, useState } from 'react'
import { createPickupPreview, initialPickupPreview, PICKUP_QUERY_LIMIT, sanitizePickupQuery } from '../src/cart/pickupPreview'

export function CartPickupPreview() {
  const [query, setQuery] = useState('')
  const [state, setState] = useState(initialPickupPreview)
  const search = useRef<ReturnType<typeof createPickupPreview> | null>(null)
  if (search.current === null) search.current = createPickupPreview(setState)
  useEffect(() => () => search.current?.dispose(), [])
  return <details className="cartPickupPreview" onToggle={(event) => {
    if (!event.currentTarget.open) search.current?.reset()
  }}>
    <summary>Проверить пункты выдачи Ozon</summary>
    <p id="cart-pickup-help">Введите только город или адрес пункта выдачи, без контактных данных.</p>
    <form onSubmit={(event) => { event.preventDefault(); void search.current?.submit(query) }}>
      <div className="field">
        <label htmlFor="cart-pickup-query">Город или адрес пункта выдачи</label>
        <input id="cart-pickup-query" type="text" autoComplete="off" maxLength={PICKUP_QUERY_LIMIT}
          aria-describedby="cart-pickup-help" value={query} onChange={(event) => {
            search.current?.reset()
            setQuery(sanitizePickupQuery(event.target.value))
          }} />
      </div>
      <button className="primary" type="submit" disabled={query.trim().length < 2 || state.status === 'loading'}>
        {state.status === 'unavailable' ? 'Повторить поиск' : 'Найти пункты'}
      </button>
    </form>
    <div role="status" aria-live="polite" aria-busy={state.status === 'loading'}>
      {state.status === 'initial' && <p>Укажите от 2 символов и нажмите «Найти пункты».</p>}
      {state.status === 'loading' && <p>Ищем пункты Ozon…</p>}
      {state.status === 'empty' && <p>По этому запросу совпадений нет. Уточните город или адрес и повторите поиск.</p>}
      {state.status === 'unavailable' && <p>Сервис поиска сейчас недоступен. Повторите поиск.</p>}
      {state.status === 'results' && <><p>Первые найденные пункты (до 5):</p>
        <ul>{state.points.map((point) => <li key={point.id}><strong>{point.name}</strong><br />{point.address}</li>)}</ul>
      </>}
    </div>
    <p>Стоимость и сроки подтверждаются отдельно, пункт выбирается при оформлении</p>
  </details>
}
