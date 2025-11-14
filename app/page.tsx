'use client'

import { useState, useEffect } from 'react'
import { Lock, Plus, Eye, EyeOff, Copy, Trash2, Search, Key, Shield, CheckCircle2 } from 'lucide-react'

interface PasswordEntry {
  id: string
  title: string
  username: string
  password: string
  url: string
  notes: string
  createdAt: number
}

export default function Home() {
  const [masterPassword, setMasterPassword] = useState('')
  const [isUnlocked, setIsUnlocked] = useState(false)
  const [entries, setEntries] = useState<PasswordEntry[]>([])
  const [showAddModal, setShowAddModal] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [showPasswords, setShowPasswords] = useState<{ [key: string]: boolean }>({})
  const [copySuccess, setCopySuccess] = useState<string | null>(null)

  const [newEntry, setNewEntry] = useState({
    title: '',
    username: '',
    password: '',
    url: '',
    notes: ''
  })

  useEffect(() => {
    if (isUnlocked) {
      loadEntries()
    }
  }, [isUnlocked])

  const loadEntries = () => {
    const stored = localStorage.getItem('htb_passwords')
    if (stored) {
      try {
        const decrypted = simpleDecrypt(stored, masterPassword)
        setEntries(JSON.parse(decrypted))
      } catch {
        setEntries([])
      }
    }
  }

  const saveEntries = (updatedEntries: PasswordEntry[]) => {
    const encrypted = simpleEncrypt(JSON.stringify(updatedEntries), masterPassword)
    localStorage.setItem('htb_passwords', encrypted)
    setEntries(updatedEntries)
  }

  const simpleEncrypt = (text: string, key: string): string => {
    let result = ''
    for (let i = 0; i < text.length; i++) {
      const charCode = text.charCodeAt(i) ^ key.charCodeAt(i % key.length)
      result += String.fromCharCode(charCode)
    }
    return btoa(result)
  }

  const simpleDecrypt = (encrypted: string, key: string): string => {
    const decoded = atob(encrypted)
    let result = ''
    for (let i = 0; i < decoded.length; i++) {
      const charCode = decoded.charCodeAt(i) ^ key.charCodeAt(i % key.length)
      result += String.fromCharCode(charCode)
    }
    return result
  }

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault()
    if (masterPassword.length >= 8) {
      setIsUnlocked(true)
    }
  }

  const handleAddEntry = () => {
    if (!newEntry.title || !newEntry.password) return

    const entry: PasswordEntry = {
      id: Date.now().toString(),
      ...newEntry,
      createdAt: Date.now()
    }

    saveEntries([...entries, entry])
    setNewEntry({ title: '', username: '', password: '', url: '', notes: '' })
    setShowAddModal(false)
  }

  const handleDeleteEntry = (id: string) => {
    saveEntries(entries.filter(e => e.id !== id))
  }

  const generatePassword = () => {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=[]{}|;:,.<>?'
    let password = ''
    for (let i = 0; i < 16; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    setNewEntry({ ...newEntry, password })
  }

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text)
    setCopySuccess(type)
    setTimeout(() => setCopySuccess(null), 2000)
  }

  const filteredEntries = entries.filter(entry =>
    entry.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    entry.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    entry.url.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (!isUnlocked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-htb-dark-bg p-4">
        <div className="w-full max-w-md">
          <div className="bg-htb-card-bg border border-htb-border rounded-lg p-8 shadow-2xl">
            <div className="flex justify-center mb-6">
              <div className="bg-htb-green rounded-full p-4">
                <Shield className="w-12 h-12 text-htb-darker" />
              </div>
            </div>

            <h1 className="text-3xl font-bold text-center mb-2 text-htb-green">HTB Password Manager</h1>
            <p className="text-center text-htb-text-secondary mb-8">Secure vault for your credentials</p>

            <form onSubmit={handleUnlock} className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2 text-htb-text-secondary">
                  Master Password
                </label>
                <input
                  type="password"
                  value={masterPassword}
                  onChange={(e) => setMasterPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-htb-darker border border-htb-border rounded-lg focus:outline-none focus:border-htb-green text-white"
                  placeholder="Enter master password"
                  minLength={8}
                  required
                />
                <p className="mt-2 text-xs text-htb-text-secondary">
                  Minimum 8 characters required
                </p>
              </div>

              <button
                type="submit"
                className="w-full bg-htb-green text-htb-darker font-bold py-3 rounded-lg hover:bg-opacity-90 transition-all duration-200 flex items-center justify-center gap-2"
              >
                <Lock className="w-5 h-5" />
                Unlock Vault
              </button>
            </form>

            <div className="mt-6 p-4 bg-htb-darker border border-htb-border rounded-lg">
              <p className="text-xs text-htb-text-secondary">
                <strong className="text-htb-green">Security Note:</strong> Your passwords are encrypted locally in your browser. No data is sent to any server.
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-htb-dark-bg">
      <header className="bg-htb-card-bg border-b border-htb-border">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-htb-green rounded-lg p-2">
              <Shield className="w-6 h-6 text-htb-darker" />
            </div>
            <h1 className="text-2xl font-bold text-htb-green">HTB Password Manager</h1>
          </div>

          <button
            onClick={() => {
              setIsUnlocked(false)
              setMasterPassword('')
              setEntries([])
            }}
            className="px-4 py-2 bg-htb-darker border border-htb-border rounded-lg hover:border-htb-green transition-colors text-sm"
          >
            Lock Vault
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6 flex gap-4 flex-wrap">
          <div className="flex-1 min-w-[300px] relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-htb-text-secondary w-5 h-5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search passwords..."
              className="w-full pl-10 pr-4 py-3 bg-htb-card-bg border border-htb-border rounded-lg focus:outline-none focus:border-htb-green text-white"
            />
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-6 py-3 bg-htb-green text-htb-darker font-bold rounded-lg hover:bg-opacity-90 transition-all duration-200 flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add Password
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredEntries.map((entry) => (
            <div key={entry.id} className="bg-htb-card-bg border border-htb-border rounded-lg p-6 hover:border-htb-green transition-colors">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="bg-htb-green rounded-lg p-2">
                    <Key className="w-5 h-5 text-htb-darker" />
                  </div>
                  <h3 className="text-lg font-bold text-white">{entry.title}</h3>
                </div>
                <button
                  onClick={() => handleDeleteEntry(entry.id)}
                  className="text-red-400 hover:text-red-300 transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3">
                {entry.username && (
                  <div>
                    <label className="text-xs text-htb-text-secondary">Username</label>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-sm text-white flex-1 truncate">{entry.username}</p>
                      <button
                        onClick={() => copyToClipboard(entry.username, `${entry.id}-username`)}
                        className="text-htb-green hover:text-opacity-80 transition-colors"
                      >
                        {copySuccess === `${entry.id}-username` ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                <div>
                  <label className="text-xs text-htb-text-secondary">Password</label>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-sm text-white flex-1 truncate font-mono">
                      {showPasswords[entry.id] ? entry.password : '••••••••••••'}
                    </p>
                    <button
                      onClick={() => setShowPasswords({ ...showPasswords, [entry.id]: !showPasswords[entry.id] })}
                      className="text-htb-text-secondary hover:text-htb-green transition-colors"
                    >
                      {showPasswords[entry.id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => copyToClipboard(entry.password, `${entry.id}-password`)}
                      className="text-htb-green hover:text-opacity-80 transition-colors"
                    >
                      {copySuccess === `${entry.id}-password` ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {entry.url && (
                  <div>
                    <label className="text-xs text-htb-text-secondary">URL</label>
                    <a
                      href={entry.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-htb-green hover:underline block truncate mt-1"
                    >
                      {entry.url}
                    </a>
                  </div>
                )}

                {entry.notes && (
                  <div>
                    <label className="text-xs text-htb-text-secondary">Notes</label>
                    <p className="text-sm text-white mt-1 line-clamp-2">{entry.notes}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {filteredEntries.length === 0 && (
          <div className="text-center py-16">
            <div className="inline-block bg-htb-card-bg border border-htb-border rounded-full p-6 mb-4">
              <Lock className="w-16 h-16 text-htb-text-secondary" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No passwords found</h3>
            <p className="text-htb-text-secondary mb-6">
              {searchQuery ? 'Try a different search term' : 'Add your first password to get started'}
            </p>
          </div>
        )}
      </main>

      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-htb-card-bg border border-htb-border rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-htb-green mb-6">Add New Password</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-htb-text-secondary">
                  Title *
                </label>
                <input
                  type="text"
                  value={newEntry.title}
                  onChange={(e) => setNewEntry({ ...newEntry, title: e.target.value })}
                  className="w-full px-4 py-2 bg-htb-darker border border-htb-border rounded-lg focus:outline-none focus:border-htb-green text-white"
                  placeholder="e.g., Gmail, GitHub"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-htb-text-secondary">
                  Username / Email
                </label>
                <input
                  type="text"
                  value={newEntry.username}
                  onChange={(e) => setNewEntry({ ...newEntry, username: e.target.value })}
                  className="w-full px-4 py-2 bg-htb-darker border border-htb-border rounded-lg focus:outline-none focus:border-htb-green text-white"
                  placeholder="username@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-htb-text-secondary">
                  Password *
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newEntry.password}
                    onChange={(e) => setNewEntry({ ...newEntry, password: e.target.value })}
                    className="flex-1 px-4 py-2 bg-htb-darker border border-htb-border rounded-lg focus:outline-none focus:border-htb-green text-white font-mono"
                    placeholder="Enter password"
                  />
                  <button
                    onClick={generatePassword}
                    className="px-4 py-2 bg-htb-green text-htb-darker rounded-lg hover:bg-opacity-90 transition-colors font-bold"
                  >
                    Generate
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-htb-text-secondary">
                  URL
                </label>
                <input
                  type="url"
                  value={newEntry.url}
                  onChange={(e) => setNewEntry({ ...newEntry, url: e.target.value })}
                  className="w-full px-4 py-2 bg-htb-darker border border-htb-border rounded-lg focus:outline-none focus:border-htb-green text-white"
                  placeholder="https://example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-htb-text-secondary">
                  Notes
                </label>
                <textarea
                  value={newEntry.notes}
                  onChange={(e) => setNewEntry({ ...newEntry, notes: e.target.value })}
                  className="w-full px-4 py-2 bg-htb-darker border border-htb-border rounded-lg focus:outline-none focus:border-htb-green text-white resize-none"
                  rows={3}
                  placeholder="Additional notes..."
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowAddModal(false)
                  setNewEntry({ title: '', username: '', password: '', url: '', notes: '' })
                }}
                className="flex-1 px-4 py-2 bg-htb-darker border border-htb-border rounded-lg hover:border-htb-green transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddEntry}
                disabled={!newEntry.title || !newEntry.password}
                className="flex-1 px-4 py-2 bg-htb-green text-htb-darker font-bold rounded-lg hover:bg-opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add Password
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
