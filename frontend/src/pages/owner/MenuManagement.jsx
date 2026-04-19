import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import {menuService} from '../../services/menuServices'
import Modal from '../../components/common/Modal'
import { PageSpinner } from '../../components/common/Spinner'
import EmptyState from '../../components/common/EmptyState'
import { formatPrice, categoryIcon } from '../../utils/helpers'
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight, ImagePlus } from 'lucide-react'
import { toast } from 'react-toastify'
import { handleApiError } from '../../utils/helpers'
import { usePageTitle } from '../../hooks/usePageTitle'

const CATEGORIES = ['STARTER','MAIN_COURSE','SIDE','DESSERT','BEVERAGE','SPECIAL']
const EMPTY_FORM = {
  name: '', description: '', price: '',
  category: 'MAIN_COURSE', available: true,
  prepTimeMinutes: '', imageUrl: ''
}

export default function MenuManagement() {
  usePageTitle('Menu Management')
  const { user } = useAuth()
  const restaurantId = user?.restaurantId

  const [menu,      setMenu]      = useState(null)
  const [loading,   setLoading]   = useState(true)
  const [modal,     setModal]     = useState(false)
  const [editing,   setEditing]   = useState(null)
  const [form,      setForm]      = useState(EMPTY_FORM)
  const [saving,    setSaving]    = useState(false)
  const [uploading, setUploading] = useState(false)
  const [menuExists, setMenuExists] = useState(false)

  // ── Load menu on mount ───────────────────────────────────────────────
  useEffect(() => {
    if (!restaurantId) return
    menuService.getFullMenu(restaurantId)
      .then(({ data }) => {
        setMenu(data.data)
        setMenuExists(true)
      })
      .catch((err) => {
        // 404 = no menu yet — that's OK, we'll create it on first item add
        if (err.response?.status === 404) {
          setMenu({ items: [] })
          setMenuExists(false)
        } else {
          toast.error('Failed to load menu')
        }
      })
      .finally(() => setLoading(false))
  }, [restaurantId])

  const openAdd  = () => { setEditing(null); setForm(EMPTY_FORM); setModal(true) }
  const openEdit = (item) => {
    setEditing(item.itemId)
    setForm({
      name:           item.name,
      description:    item.description || '',
      price:          item.price,
      category:       item.category,
      available:      item.available,
      prepTimeMinutes: item.prepTimeMinutes || '',
      imageUrl:       item.imageUrl || ''
    })
    setModal(true)
  }

  const handleImageUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    try {
      const { data } = await menuService.uploadImage(file)
      setForm(p => ({ ...p, imageUrl: data.data?.url || data.url || '' }))
      toast.success('Image uploaded!')
    } catch { toast.error('Upload failed') }
    finally { setUploading(false) }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) { toast.warning('Item name is required'); return }
    if (!form.price)       { toast.warning('Price is required'); return }
    if (!restaurantId)     { toast.error('Restaurant not found'); return }

    setSaving(true)
    try {
      const payload = {
        name:           form.name.trim(),
        description:    form.description.trim(),
        price:          parseFloat(form.price),
        category:       form.category,
        available:      form.available,
        imageUrl:       form.imageUrl || null,
        prepTimeMinutes: form.prepTimeMinutes ? parseInt(form.prepTimeMinutes) : null,
      }

      let updatedMenu

      if (editing) {
        // Update existing item
        const { data } = await menuService.updateMenuItem(restaurantId, editing, payload)
        updatedMenu = data.data
        toast.success('Item updated!')
      } else if (!menuExists) {
        // No menu exists yet — create menu with this first item
        const { data } = await menuService.createMenu({
          restaurantId,
          items: [payload]
        })
        updatedMenu = data.data
        setMenuExists(true)
        toast.success('Menu created with first item!')
      } else {
        // Menu exists — add item
        const { data } = await menuService.addMenuItem(restaurantId, payload)
        updatedMenu = data.data
        toast.success('Item added!')
      }

      setMenu(updatedMenu)
      setModal(false)
      setForm(EMPTY_FORM)

    } catch (err) {
      toast.error(handleApiError(err))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (itemId, name) => {
    if (!confirm(`Delete "${name}"?`)) return
    try {
      await menuService.deleteMenuItem(restaurantId, itemId)
      // Refresh menu
      const { data } = await menuService.getFullMenu(restaurantId)
      setMenu(data.data)
      toast.success('Item deleted')
    } catch (err) { toast.error(handleApiError(err)) }
  }

  const handleToggle = async (itemId) => {
    try {
      const { data } = await menuService.toggleItem(restaurantId, itemId)
      setMenu(data.data)
    } catch (err) { toast.error(handleApiError(err)) }
  }

  if (!restaurantId) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-400">Restaurant not linked to your account.</p>
      </div>
    )
  }

  if (loading) return <PageSpinner />

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-dark text-2xl">Menu Management</h1>
          <p className="text-gray-400 text-sm">
            {menu?.items?.length ?? 0} items
            {!menuExists && ' — Add your first item to create the menu'}
          </p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2 text-sm">
          <Plus size={16} /> Add Item
        </button>
      </div>

      {/* No items yet */}
      {!menu?.items?.length ? (
        <EmptyState
          icon="🍽️"
          title="No menu items yet"
          subtitle="Add your first dish to create your menu"
          action={
            <button onClick={openAdd} className="btn-primary">
              Add First Item
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {menu.items.map(item => (
            <div key={item.itemId}
              className={`card border transition-all ${
                !item.available ? 'opacity-60 border-gray-200' : 'border-gray-100'
              }`}>
              {item.imageUrl && (
                <img src={item.imageUrl} alt={item.name}
                  className="w-full h-36 object-cover rounded-xl mb-3" />
              )}
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="font-semibold text-dark">{item.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {categoryIcon(item.category)} {item.category?.replace('_', ' ')}
                  </p>
                </div>
                <span className="font-bold text-primary">{formatPrice(item.price)}</span>
              </div>
              {item.description && (
                <p className="text-xs text-gray-400 mb-3 line-clamp-2">{item.description}</p>
              )}
              <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
                <button onClick={() => openEdit(item)}
                  className="btn-ghost p-2 text-gray-500 hover:text-primary">
                  <Pencil size={15} />
                </button>
                <button onClick={() => handleDelete(item.itemId, item.name)}
                  className="btn-ghost p-2 text-gray-500 hover:text-error">
                  <Trash2 size={15} />
                </button>
                <button onClick={() => handleToggle(item.itemId)}
                  className="ml-auto flex items-center gap-1.5 text-xs font-medium transition-colors"
                  style={{ color: item.available ? '#4CAF50' : '#9CA3AF' }}>
                  {item.available
                    ? <ToggleRight size={18} />
                    : <ToggleLeft size={18} />}
                  {item.available ? 'Available' : 'Hidden'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={modal}
        onClose={() => { setModal(false); setForm(EMPTY_FORM) }}
        title={editing ? 'Edit Item' : 'Add Menu Item'}
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-4">

          {/* Name */}
          <div>
            <label className="text-sm font-semibold text-dark block mb-1.5">
              Item Name *
            </label>
            <input
              type="text"
              placeholder="e.g. Butter Chicken"
              value={form.name}
              onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
              className="input-field"
              required
            />
          </div>

          {/* Price */}
          <div>
            <label className="text-sm font-semibold text-dark block mb-1.5">
              Price *
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={form.price}
              onChange={e => setForm(p => ({ ...p, price: e.target.value }))}
              className="input-field"
              required
            />
          </div>

          {/* Prep time */}
          <div>
            <label className="text-sm font-semibold text-dark block mb-1.5">
              Prep Time (minutes)
            </label>
            <input
              type="number"
              min="1"
              placeholder="15"
              value={form.prepTimeMinutes}
              onChange={e => setForm(p => ({ ...p, prepTimeMinutes: e.target.value }))}
              className="input-field"
            />
          </div>

          {/* Image URL */}
          <div>
            <label className="text-sm font-semibold text-dark block mb-1.5">
              Image URL
            </label>
            <input
              type="url"
              placeholder="https://..."
              value={form.imageUrl}
              onChange={e => setForm(p => ({ ...p, imageUrl: e.target.value }))}
              className="input-field"
            />
          </div>

          {/* Image upload */}
          <div>
            <label className="text-sm font-semibold text-dark block mb-1.5">
              Upload Image
            </label>
            <label className="flex items-center gap-2 px-4 py-2.5 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-primary transition-colors text-sm text-gray-500">
              <ImagePlus size={16} />
              {uploading ? 'Uploading...' : 'Choose image file'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
                disabled={uploading}
              />
            </label>
          </div>

          {/* Category */}
          <div>
            <label className="text-sm font-semibold text-dark block mb-1.5">
              Category
            </label>
            <select
              value={form.category}
              onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
              className="input-field"
            >
              {CATEGORIES.map(c => (
                <option key={c} value={c}>{c.replace('_', ' ')}</option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="text-sm font-semibold text-dark block mb-1.5">
              Description
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
              placeholder="Describe the dish..."
              className="input-field resize-none"
            />
          </div>

          {/* Available toggle */}
          <label className="flex items-center gap-3 cursor-pointer">
            <div className="relative">
              <input
                type="checkbox"
                className="sr-only"
                checked={form.available}
                onChange={e => setForm(p => ({ ...p, available: e.target.checked }))}
              />
              <div className={`w-10 h-6 rounded-full transition-colors ${
                form.available ? 'bg-primary' : 'bg-gray-300'
              }`} />
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                form.available ? 'translate-x-5' : 'translate-x-1'
              }`} />
            </div>
            <span className="text-sm font-medium text-dark">Available to order</span>
          </label>

          {/* Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => { setModal(false); setForm(EMPTY_FORM) }}
              className="btn-outline flex-1"
            >
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving
                ? 'Saving...'
                : editing ? 'Update Item' : 'Add Item'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}