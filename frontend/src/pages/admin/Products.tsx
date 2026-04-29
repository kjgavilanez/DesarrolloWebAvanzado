import { useEffect, useState } from 'react';
import { createProduct, deleteProduct, getProducts, updateProduct } from '../../api/products';
import ProductModal from '../../components/ui/ProductModal';
import Pagination from '../../components/ui/Pagination';
import type { ProductFormData } from '../../schemas/product_schema';
import type { PaginationMeta, Product } from '../../types';

const PAGE_SIZE = 10;

export default function AdminProducts() {
    const [products, setProducts] = useState<Product[]>([]);
    const [pagination, setPagination] = useState<PaginationMeta | null>(null);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const [selected, setSelected] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const { data } = await getProducts({ page, limit: PAGE_SIZE, search });
            setProducts(data.items);
            setPagination(data.pagination);
        } catch (requestError) {
            setError(requestError instanceof Error ? requestError.message : 'No se pudieron cargar los productos');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void fetchProducts();
    }, [page, search]);

    const handleSubmit = async (data: ProductFormData) => {
        try {
            const payload = {
                ...data,
                description: data.description || undefined,
                categoryId: data.categoryId || undefined,
            };

            if (selected) {
                await updateProduct(selected.id, payload);
            } else {
                await createProduct(payload);
            }

            await fetchProducts();
            setIsOpen(false);
            setSelected(null);
        } catch (requestError) {
            setError(requestError instanceof Error ? requestError.message : 'No se pudo guardar el producto');
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('¿Estás seguro?')) {
            return;
        }

        try {
            await deleteProduct(id);
            await fetchProducts();
        } catch (requestError) {
            setError(requestError instanceof Error ? requestError.message : 'No se pudo eliminar el producto');
        }
    };

    if (loading) {
        return <div className="px-4 py-10 text-slate-500">Cargando productos...</div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-600">Productos</p>
                    <h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-900">Catálogo</h1>
                </div>

                <label className="w-full sm:max-w-md">
                    <span className="mb-2 block text-sm font-medium text-slate-600">Buscar por nombre o SKU</span>
                    <input
                        value={search}
                        onChange={(event) => {
                            setPage(1);
                            setSearch(event.target.value);
                        }}
                        placeholder="Ej. camisa, SKU-001"
                        className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
                    />
                </label>

                <button
                    onClick={() => {
                        setSelected(null);
                        setIsOpen(true);
                    }}
                    className="rounded-full bg-emerald-500 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-600"
                >
                    + Nuevo producto
                </button>
            </div>

            {error ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            ) : null}

            <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200">
                        <thead className="bg-slate-50 text-left text-sm text-slate-600">
                            <tr>
                                <th className="px-6 py-4">Nombre</th>
                                <th className="px-6 py-4">Slug</th>
                                <th className="px-6 py-4">SKU</th>
                                <th className="px-6 py-4 text-right">Precio</th>
                                <th className="px-6 py-4 text-right">Estado</th>
                                <th className="px-6 py-4 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                            {products.map((product) => (
                                <tr key={product.id}>
                                    <td className="px-6 py-4 font-medium text-slate-900">{product.name}</td>
                                    <td className="px-6 py-4">{product.slug}</td>
                                    <td className="px-6 py-4">{product.sku}</td>
                                    <td className="px-6 py-4 text-right">${Number(product.price).toFixed(2)}</td>
                                    <td className="px-6 py-4 text-right capitalize">{product.isActive ? 'Activo' : 'Inactivo'}</td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="inline-flex gap-2">
                                            <button
                                                onClick={() => {
                                                    setSelected(product);
                                                    setIsOpen(true);
                                                }}
                                                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                            >
                                                Editar
                                            </button>
                                            <button
                                                onClick={() => handleDelete(product.id)}
                                                className="rounded-full bg-rose-500 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-600"
                                            >
                                                Eliminar
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <ProductModal
                isOpen={isOpen}
                onClose={() => setIsOpen(false)}
                onSubmit={handleSubmit}
                product={selected}
            />

            {pagination ? (
                <Pagination
                    page={pagination.page}
                    totalPages={pagination.totalPages}
                    total={pagination.total}
                    limit={pagination.limit}
                    onPageChange={setPage}
                    label="productos"
                />
            ) : null}
        </div>
    );
}