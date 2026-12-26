import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'

function App() {
  const [items, setItems] = useState(() => {
    return JSON.parse(localStorage.getItem('notes') || '[]')
  })
  const [text, setText] = useState('')
  const [filter, setFilter] = useState('Все')
  const [search, setSearch] = useState('')
  const [order, setOrder] = useState('Сначала новые')
  const [editId, setEditId] = useState(null)
  const [draft, setDraft] = useState('')

  useEffect(() => {
    localStorage.setItem('notes', JSON.stringify(items))
  }, [items])

  function handleSubmit(e) {
    e.preventDefault()
    if (!text.trim()) return
    const note = {
      id: crypto.randomUUID(),
      text: text.trim(),
      date: Date.now(),
      done: false
    }
    setItems([...items, note])
    setText('')
    setFilter('Все')
    setSearch('')
  }

  function update(id, changes) {
    setItems(prev => prev.map(item =>
      item.id === id ? { ...item, ...changes } : item
    ))
  }

  function save() {
    if (draft.trim()) update(editId, { text: draft.trim() })
    setEditId(null)
  }

  function clearAll() {
    if (window.confirm('Удалить все заметки?')) setItems([])
  }

  const done = items.filter(item => item.done).length
  const visible = items.filter(item => {
    const matches = item.text.toLowerCase().includes(search.trim().toLowerCase())
    const status = filter === 'Все' || (filter === 'Выполненные' ? item.done : !item.done)
    return matches && status
  })
  visible.sort((a, b) => order === 'Сначала новые' ? b.date - a.date : a.date - b.date)

  return (
    <main>
      <header>
        <h1>Мои заметки</h1>
        <span>Осталось {items.length - done} · Выполнено {done}</span>
      </header>
      <form onSubmit={handleSubmit}>
        <input placeholder="Новая заметка" value={text} onChange={e => setText(e.target.value)} />
        <button className="primary" disabled={!text.trim()}>Добавить</button>
      </form>
      <section>
        <input type="search" placeholder="Поиск по тексту" value={search} onChange={e => setSearch(e.target.value)} />
        <select aria-label="По дате создания" value={order} onChange={e => setOrder(e.target.value)}>
          <option>Сначала новые</option>
          <option>Сначала старые</option>
        </select>
      </section>
      <nav>
        {['Все', 'Активные', 'Выполненные'].map(name =>
          <button key={name} aria-pressed={filter === name} onClick={() => setFilter(name)}>{name}</button>
        )}
      </nav>
      {!visible.length && <p>{items.length ? 'Ничего не найдено' : 'Заметок пока нет'}</p>}
      {visible.map(item =>
        <article key={item.id}>
          <button className="check" aria-label="Изменить статус" aria-pressed={item.done}
            onClick={() => update(item.id, { done: !item.done })}>{item.done ? '✓' : ''}</button>
          <div>
            {editId === item.id ?
              <input autoFocus aria-label="Редактирование" value={draft}
                onChange={e => setDraft(e.target.value)}
                onBlur={e => { if (!e.target.dataset.cancel) save() }}
                onKeyDown={e => {
                  if (e.key === 'Enter') e.currentTarget.blur()
                  if (e.key === 'Escape') {
                    e.currentTarget.dataset.cancel = "yes"
                    setEditId(null)
                  }
                }} /> :
              <button className={item.done ? 'title done' : 'title'}
                onDoubleClick={() => {
                  setEditId(item.id)
                  setDraft(item.text)
                }}>{item.text}</button>}
            <small>{new Date(item.date).toLocaleString('ru-RU')}</small>
          </div>
          <button className="remove" onClick={() => setItems(prev => prev.filter(n => n.id !== item.id))}>Удалить</button>
        </article>
      )}
      <footer>
        <span>{editId ? 'Enter — сохранить · Escape — отменить' : 'Двойной клик по тексту — изменить'}</span>
        <button className="remove" disabled={!items.length} onClick={clearAll}>Очистить всё</button>
      </footer>
    </main>
  )
}

createRoot(document.getElementById('root')).render(<App />)
