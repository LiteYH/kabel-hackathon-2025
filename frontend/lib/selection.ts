"use client"

export type SelectedJob = {
  id: string
  title: string
  company: string
  location?: string
  salary?: string
  matchPercentage?: number
  description?: string
}

const STORAGE_KEY = "kabel:selection:list"

export function readSelection(): SelectedJob[] {
  try {
    const raw = typeof window !== "undefined" ? window.localStorage.getItem(STORAGE_KEY) : null
    if (!raw) return []
    return JSON.parse(raw) as SelectedJob[]
  } catch (e) {
    console.error("readSelection", e)
    return []
  }
}

export function saveSelection(items: SelectedJob[]) {
  try {
    if (typeof window !== "undefined") window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch (e) {
    console.error("saveSelection", e)
  }
}

export function addToSelection(job: SelectedJob) {
  const list = readSelection()
  const exists = list.find((j) => j.id === job.id)
  if (exists) return list
  const next = [...list, job]
  saveSelection(next)
  return next
}

export function removeFromSelection(jobId: string) {
  const list = readSelection()
  const next = list.filter((j) => j.id !== jobId)
  saveSelection(next)
  return next
}
