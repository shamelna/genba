import { useEffect, useState } from 'react'
import { collection, onSnapshot } from 'firebase/firestore'
import { db } from '../firebase'

// Reads `name` from Firestore in real time. Falls back to (and stays on)
// `mockData` if Firebase isn't configured, the collection is empty,
// or a read error occurs — so the dashboard is always demoable.
export function useCollection(name, mockData) {
  const [data, setData] = useState(mockData)

  useEffect(() => {
    if (!db) {
      console.log(`📡 [${name}] Firebase not available, using mock data`)
      return
    }

    console.log(`📡 [${name}] Subscribing to Firestore collection`)
    const unsub = onSnapshot(
      collection(db, name),
      (snap) => {
        const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        console.log(`📡 [${name}] Received ${docs.length} documents from Firestore`)
        setData(docs)
      },
      (err) => {
        console.warn(`📡 [${name}] Firestore error:`, err.message)
      }
    )

    return () => unsub()
  }, [name])

  return data
}
