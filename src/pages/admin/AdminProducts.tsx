import { useEffect, useState, useRef } from 'react';
import { adminFetchAllProducts, adminAddProduct, adminUpdateProduct, adminDeleteProduct } from '../../api/admin';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';
import { formatPrice } from '../../lib/utils';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { productSchema, type ProductInput } from '../../lib/validators';
import type { Product } from '../../types';

function ProductForm({
  onSubmit,
  defaultValues,
  loading,
}: {
  onSubmit: (data: ProductInput, img: File | null) => Promise<void>;
  defaultValues?: Partial<ProductInput>;
  loading: boolean;
}) {
  const [imgFile, setImgFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<ProductInput>({
    resolver: zodResolver(productSchema),
    defaultValues: { isActive: true, stock: 0, tags: [], ...defaultValues },
  });

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 2 * 1024 * 1024) { alert('Image must be under 2MB'); return; }
    setImgFile(f);
    setPreview(URL.createObjectURL(f));
  }

  return (
    <form onSubmit={handleSubmit((d) => onSubmit(d, imgFile))} className="space-y-4" noValidate>
      <Input label="Product Name" required {...register('name')} error={errors.name?.message} />
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Description <span className="text-red-500">*</span></label>
        <textarea
          rows={3}
          {...register('description')}
          className="input-field resize-none"
          placeholder="Describe the product…"
          aria-describedby={errors.description ? 'desc-error' : undefined}
        />
        {errors.description && <p id="desc-error" role="alert" className="text-xs text-red-600 mt-1">{errors.description.message}</p>}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input label="Price (₹)" type="number" required {...register('price', { valueAsNumber: true })} error={errors.price?.message} />
        <Input label="Compare Price (₹)" type="number" {...register('comparePrice', { valueAsNumber: true, setValueAs: v => v === '' ? null : Number(v) })} error={errors.comparePrice?.message} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input label="Category" required placeholder="electronics" {...register('category')} error={errors.category?.message} />
        <Input label="SKU" required placeholder="SKU-001" {...register('sku')} error={errors.sku?.message} />
      </div>
      <Input label="Stock" type="number" required {...register('stock', { valueAsNumber: true })} error={errors.stock?.message} />

      {/* Image upload */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Product Image <span className="text-xs text-gray-400">(max 2MB)</span></label>
        <div className="flex items-center gap-4">
          {preview && <img src={preview} alt="Preview" className="h-16 w-16 rounded-lg object-cover border border-gray-100" />}
          <button type="button" onClick={() => fileRef.current?.click()} className="btn-secondary text-xs px-3 py-2">
            {imgFile ? 'Change Image' : 'Upload Image'}
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} aria-label="Upload product image" />
        </div>
      </div>

      {/* Active toggle */}
      <label className="flex items-center gap-2 cursor-pointer">
        <input type="checkbox" {...register('isActive')} className="rounded border-gray-300" />
        <span className="text-sm font-medium text-gray-700">Active (visible to customers)</span>
      </label>

      <Button type="submit" loading={loading} className="w-full">Save Product</Button>
    </form>
  );
}

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  async function reload() {
    setLoading(true);
    setProducts(await adminFetchAllProducts());
    setLoading(false);
  }

  useEffect(() => { reload(); }, []);

  async function handleAdd(data: ProductInput, img: File | null) {
    setSaving(true);
    try { await adminAddProduct(data, img); setAddOpen(false); await reload(); }
    finally { setSaving(false); }
  }

  async function handleEdit(data: ProductInput, img: File | null) {
    if (!editProduct) return;
    setSaving(true);
    try { await adminUpdateProduct(editProduct.id, data, img); setEditProduct(null); await reload(); }
    finally { setSaving(false); }
  }

  async function handleDelete() {
    if (!deleteId) return;
    const p = products.find((x) => x.id === deleteId);
    await adminDeleteProduct(deleteId, p?.imageUrl);
    setDeleteId(null);
    await reload();
  }

  return (
    <AdminLayout>
      <div className="page-enter">
        <div className="flex items-center justify-between mb-6">
          <h1 className="section-title">Products</h1>
          <Button size="sm" onClick={() => setAddOpen(true)} aria-label="Add new product">+ Add Product</Button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Spinner className="h-8 w-8 text-blue-600" /></div>
        ) : (
          <div className="card overflow-hidden">
            <table className="w-full text-sm" aria-label="Products table">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th scope="col" className="px-4 py-3 text-left font-semibold text-gray-700">Product</th>
                  <th scope="col" className="px-4 py-3 text-left font-semibold text-gray-700 hidden md:table-cell">Category</th>
                  <th scope="col" className="px-4 py-3 text-left font-semibold text-gray-700">Price</th>
                  <th scope="col" className="px-4 py-3 text-left font-semibold text-gray-700 hidden sm:table-cell">Stock</th>
                  <th scope="col" className="px-4 py-3 text-left font-semibold text-gray-700">Status</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50 transition">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={p.imageUrl || 'https://placehold.co/40x40/f3f4f6/9ca3af?text=?'} alt="" className="h-9 w-9 rounded object-cover border border-gray-100" />
                        <span className="font-medium text-gray-900 max-w-[180px] truncate">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-500 capitalize hidden md:table-cell">{p.category}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">{formatPrice(p.price)}</td>
                    <td className="px-4 py-3 text-gray-500 hidden sm:table-cell">{p.stock}</td>
                    <td className="px-4 py-3">
                      <Badge variant={p.isActive ? 'success' : 'default'}>{p.isActive ? 'Active' : 'Inactive'}</Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="sm" onClick={() => setEditProduct(p)} aria-label={`Edit ${p.name}`}>Edit</Button>
                        <Button variant="ghost" size="sm" className="text-red-500 hover:bg-red-50" onClick={() => setDeleteId(p.id)} aria-label={`Delete ${p.name}`}>Delete</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!products.length && <p className="text-center py-10 text-gray-400">No products yet. Add one!</p>}
          </div>
        )}
      </div>

      {/* Add Modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Product" size="lg">
        <ProductForm onSubmit={handleAdd} loading={saving} />
      </Modal>

      {/* Edit Modal */}
      <Modal open={!!editProduct} onClose={() => setEditProduct(null)} title="Edit Product" size="lg">
        {editProduct && (
          <ProductForm
            onSubmit={handleEdit}
            loading={saving}
            defaultValues={{
              name: editProduct.name,
              description: editProduct.description,
              price: editProduct.price,
              comparePrice: editProduct.comparePrice,
              category: editProduct.category,
              sku: editProduct.sku,
              stock: editProduct.stock,
              isActive: editProduct.isActive,
            }}
          />
        )}
      </Modal>

      {/* Delete Confirm */}
      <Modal
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Delete Product"
        size="sm"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="danger" size="sm" onClick={handleDelete}>Delete</Button>
          </>
        }
      >
        <p className="text-sm text-gray-600">Are you sure you want to delete this product? This cannot be undone.</p>
      </Modal>
    </AdminLayout>
  );
}
