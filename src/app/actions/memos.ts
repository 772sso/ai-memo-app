'use server'

import { v4 as uuidv4 } from 'uuid'
import { getSupabase } from '@/lib/supabase'
import { Memo, MemoFormData } from '@/types/memo'
import { sampleMemos } from '@/utils/seedData'

type MemoRow = {
  id: string
  title: string
  content: string
  category: string
  tags: string[]
  created_at: string
  updated_at: string
}

function rowToMemo(row: MemoRow): Memo {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    category: row.category,
    tags: row.tags ?? [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export async function getMemos(): Promise<Memo[]> {
  const { data, error } = await getSupabase()
    .from('memos')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('getMemos error:', error)
    return []
  }

  return (data ?? []).map(rowToMemo)
}

export async function createMemoAction(formData: MemoFormData): Promise<Memo | null> {
  const now = new Date().toISOString()
  const id = uuidv4()

  const { data, error } = await getSupabase()
    .from('memos')
    .insert({
      id,
      title: formData.title,
      content: formData.content,
      category: formData.category,
      tags: formData.tags ?? [],
      created_at: now,
      updated_at: now,
    })
    .select()
    .single()

  if (error) {
    console.error('createMemoAction error:', error)
    return null
  }

  return rowToMemo(data as MemoRow)
}

export async function updateMemoAction(
  id: string,
  formData: MemoFormData
): Promise<Memo | null> {
  const { data, error } = await getSupabase()
    .from('memos')
    .update({
      title: formData.title,
      content: formData.content,
      category: formData.category,
      tags: formData.tags ?? [],
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('updateMemoAction error:', error)
    return null
  }

  return rowToMemo(data as MemoRow)
}

export async function deleteMemoAction(id: string): Promise<boolean> {
  const { error } = await getSupabase().from('memos').delete().eq('id', id)

  if (error) {
    console.error('deleteMemoAction error:', error)
    return false
  }

  return true
}

export async function updateMemoTagsAction(
  id: string,
  tags: string[]
): Promise<Memo | null> {
  const { data, error } = await getSupabase()
    .from('memos')
    .update({
      tags,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    console.error('updateMemoTagsAction error:', error)
    return null
  }

  return rowToMemo(data as MemoRow)
}

export async function seedMemosAction(): Promise<{ seeded: boolean; count: number }> {
  const { data: existing } = await getSupabase().from('memos').select('id').limit(1)

  if (existing && existing.length > 0) {
    return { seeded: false, count: 0 }
  }

  const rows = sampleMemos.map(memo => ({
    id: uuidv4(),
    title: memo.title,
    content: memo.content,
    category: memo.category,
    tags: memo.tags,
    created_at: memo.createdAt,
    updated_at: memo.updatedAt,
  }))

  const { error } = await getSupabase().from('memos').insert(rows)

  if (error) {
    console.error('seedMemosAction error:', error)
    return { seeded: false, count: 0 }
  }

  return { seeded: true, count: rows.length }
}

export async function clearAllMemosAction(): Promise<boolean> {
  const { error } = await getSupabase().from('memos').delete().neq('id', '00000000-0000-0000-0000-000000000000')

  if (error) {
    console.error('clearAllMemosAction error:', error)
    return false
  }

  return true
}
