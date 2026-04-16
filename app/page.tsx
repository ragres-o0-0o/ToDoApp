'use client'

import { useState, useEffect, useRef } from 'react'

type Task = {
  id: string
  text: string
  done: boolean
  createdAt: number
}

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [input, setInput] = useState('')
  const [filter, setFilter] = useState<'all' | 'active' | 'done'>('all')
  const inputRef = useRef<HTMLInputElement>(null)
  const composingRef = useRef(false)

  useEffect(() => {
    const saved = localStorage.getItem('tasks')
    if (saved) setTasks(JSON.parse(saved))
  }, [])

  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks))
  }, [tasks])

  const addTask = () => {
    const text = input.trim()
    if (!text) return
    setTasks(prev => [
      { id: crypto.randomUUID(), text, done: false, createdAt: Date.now() },
      ...prev,
    ])
    setInput('')
    inputRef.current?.focus()
  }

  const toggleTask = (id: string) => {
    setTasks(prev =>
      prev.map(t => (t.id === id ? { ...t, done: !t.done } : t))
    )
  }

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id))
  }

  const filtered = tasks.filter(t => {
    if (filter === 'active') return !t.done
    if (filter === 'done') return t.done
    return true
  })

  const activeCount = tasks.filter(t => !t.done).length
  const doneCount = tasks.filter(t => t.done).length

  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-16">
      {/* Header */}
      <div className="w-full max-w-lg mb-10 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-stone-800 mb-1">
          ToDo
        </h1>
        <p className="text-sm text-stone-400">今日もひとつずつ、こなしていこう</p>
      </div>

      {/* Input */}
      <div className="w-full max-w-lg mb-6">
        <div className="flex gap-2 bg-white rounded-2xl shadow-sm border border-stone-200 p-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onCompositionStart={() => { composingRef.current = true }}
            onCompositionEnd={() => { composingRef.current = false }}
            onKeyDown={e => e.key === 'Enter' && !composingRef.current && addTask()}
            placeholder="新しいタスクを入力..."
            className="flex-1 px-3 py-2 text-stone-700 placeholder-stone-300 bg-transparent outline-none text-sm"
          />
          <button
            onClick={addTask}
            disabled={!input.trim()}
            className="px-5 py-2 bg-stone-800 text-white text-sm font-medium rounded-xl hover:bg-stone-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            追加
          </button>
        </div>
      </div>

      {/* Filter tabs */}
      {tasks.length > 0 && (
        <div className="w-full max-w-lg mb-4 flex gap-1 bg-stone-100 rounded-xl p-1">
          {([['all', 'すべて'], ['active', '未完了'], ['done', '完了']] as const).map(
            ([key, label]) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-all ${
                  filter === key
                    ? 'bg-white text-stone-800 shadow-sm'
                    : 'text-stone-400 hover:text-stone-600'
                }`}
              >
                {label}
                {key === 'active' && activeCount > 0 && (
                  <span className="ml-1 text-stone-400">({activeCount})</span>
                )}
                {key === 'done' && doneCount > 0 && (
                  <span className="ml-1 text-stone-400">({doneCount})</span>
                )}
              </button>
            )
          )}
        </div>
      )}

      {/* Task list */}
      <div className="w-full max-w-lg flex flex-col gap-2">
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-stone-300 text-sm">
            {tasks.length === 0 ? 'タスクを追加してはじめよう' : 'タスクはありません'}
          </div>
        ) : (
          filtered.map(task => (
            <div
              key={task.id}
              className={`group flex items-center gap-3 bg-white rounded-2xl px-4 py-3.5 shadow-sm border transition-all ${
                task.done ? 'border-stone-100 opacity-60' : 'border-stone-200'
              }`}
            >
              {/* Checkbox */}
              <button
                onClick={() => toggleTask(task.id)}
                className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${
                  task.done
                    ? 'bg-emerald-500 border-emerald-500'
                    : 'border-stone-300 hover:border-stone-500'
                }`}
              >
                {task.done && (
                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </button>

              {/* Text */}
              <span
                className={`flex-1 text-sm leading-relaxed ${
                  task.done ? 'line-through text-stone-400' : 'text-stone-700'
                }`}
              >
                {task.text}
              </span>

              {/* Delete */}
              <button
                onClick={() => deleteTask(task.id)}
                className="opacity-0 group-hover:opacity-100 w-6 h-6 flex items-center justify-center text-stone-300 hover:text-red-400 transition-all rounded-lg hover:bg-red-50"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))
        )}
      </div>

      {/* Footer stats */}
      {tasks.length > 0 && (
        <p className="mt-8 text-xs text-stone-300">
          {activeCount} 件残り · {doneCount} 件完了
        </p>
      )}
    </main>
  )
}
