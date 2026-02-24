'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { Memo, MemoFormData } from '@/types/memo'
import {
  getMemos,
  createMemoAction,
  updateMemoAction,
  deleteMemoAction,
  updateMemoTagsAction,
  seedMemosAction,
  clearAllMemosAction,
} from '@/app/actions/memos'

export const useMemos = () => {
  const [memos, setMemos] = useState<Memo[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  const loadMemos = useCallback(async () => {
    const loaded = await getMemos()
    setMemos(loaded)
  }, [])

  useEffect(() => {
    const init = async () => {
      setLoading(true)
      try {
        await seedMemosAction()
        await loadMemos()
      } catch (error) {
        console.error('Failed to load memos:', error)
      } finally {
        setLoading(false)
      }
    }
    init()
  }, [loadMemos])

  const createMemo = useCallback(
    async (formData: MemoFormData): Promise<Memo | null> => {
      const newMemo = await createMemoAction(formData)
      if (newMemo) {
        setMemos(prev => [newMemo, ...prev])
        return newMemo
      }
      return null
    },
    []
  )

  const updateMemo = useCallback(
    async (id: string, formData: MemoFormData): Promise<void> => {
      const updatedMemo = await updateMemoAction(id, formData)
      if (updatedMemo) {
        setMemos(prev => prev.map(m => (m.id === id ? updatedMemo : m)))
      }
    },
    []
  )

  const deleteMemo = useCallback(async (id: string): Promise<void> => {
    const ok = await deleteMemoAction(id)
    if (ok) {
      setMemos(prev => prev.filter(m => m.id !== id))
    }
  }, [])

  const updateMemoTags = useCallback(
    async (id: string, tags: string[]): Promise<void> => {
      const updatedMemo = await updateMemoTagsAction(id, tags)
      if (updatedMemo) {
        setMemos(prev => prev.map(m => (m.id === id ? updatedMemo : m)))
      }
    },
    []
  )

  const searchMemos = useCallback((query: string): void => {
    setSearchQuery(query)
  }, [])

  const filterByCategory = useCallback((category: string): void => {
    setSelectedCategory(category)
  }, [])

  const getMemoById = useCallback(
    (id: string): Memo | undefined => {
      return memos.find(memo => memo.id === id)
    },
    [memos]
  )

  const filteredMemos = useMemo(() => {
    let filtered = memos

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(memo => memo.category === selectedCategory)
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        memo =>
          memo.title.toLowerCase().includes(query) ||
          memo.content.toLowerCase().includes(query) ||
          memo.tags.some(tag => tag.toLowerCase().includes(query))
      )
    }

    return filtered
  }, [memos, selectedCategory, searchQuery])

  const clearAllMemos = useCallback(async (): Promise<void> => {
    const ok = await clearAllMemosAction()
    if (ok) {
      setMemos([])
      setSearchQuery('')
      setSelectedCategory('all')
    }
  }, [])

  const stats = useMemo(() => {
    const totalMemos = memos.length
    const categoryCounts = memos.reduce(
      (acc, memo) => {
        acc[memo.category] = (acc[memo.category] || 0) + 1
        return acc
      },
      {} as Record<string, number>
    )

    return {
      total: totalMemos,
      byCategory: categoryCounts,
      filtered: filteredMemos.length,
    }
  }, [memos, filteredMemos])

  return {
    memos: filteredMemos,
    allMemos: memos,
    loading,
    searchQuery,
    selectedCategory,
    stats,
    createMemo,
    updateMemo,
    updateMemoTags,
    deleteMemo,
    getMemoById,
    searchMemos,
    filterByCategory,
    clearAllMemos,
  }
}
