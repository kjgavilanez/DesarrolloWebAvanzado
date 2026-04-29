import { useEffect, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { getProducts } from '../../api/products';
import Card from '../../components/ui/Card';
import Pagination from '../../components/ui/Pagination';
import type { PaginationMeta, Product } from '../../types';
import { useAuthStore } from '../../store/auth_store';

const PAGE_SIZE = 8;

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const location = useLocation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const { data } = await getProducts({ page, limit: PAGE_SIZE, search });
        setProducts(data.items);
        setPagination(data.pagination);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'No se pudieron cargar los productos');
      } finally {
        setLoading(false);
      }
    };
    void fetchProducts();
  }, [page, search]);

  return (
    <div style={{ background: '#F7F4EF', minHeight: '100vh' }}>

      {/* Hero */}
      <section style={{ background: '#1A1A1A', padding: '80px 24px 72px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          {location.state && typeof location.state === 'object' && 'message' in location.state ? (
            <div style={{
              background: '#FFF0F1', border: '0.5px solid #E63946',
              borderRadius: '8px', padding: '10px 16px',
              fontSize: '13px', color: '#B82D38', marginBottom: '24px'
            }}>
              {String(location.state.message)}
            </div>
          ) : null}

          <div style={{
            display: 'inline-block', background: '#E63946', color: '#fff',
            fontSize: '10px', fontWeight: 500, letterSpacing: '.12em',
            padding: '4px 12px', borderRadius: '3px', marginBottom: '20px'
          }}>
            NUEVA TEMPORADA
          </div>

          <h1 style={{
            color: '#F7F4EF', fontSize: 'clamp(40px, 6vw, 72px)',
            fontWeight: 500, letterSpacing: '-.02em', lineHeight: 1.05,
            marginBottom: '16px'
          }}>
            LO MEJOR<br />PARA TI
          </h1>

          <p style={{
            color: '#6B6B6B', fontSize: '15px', lineHeight: 1.7,
            maxWidth: '480px', marginBottom: '32px'
          }}>
            Ropa, accesorios y más — todo en un solo lugar.<br />
            Envíos a todo Ecuador.
          </p>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <Link to="/shop" style={{
              background: '#E63946', color: '#fff',
              fontSize: '12px', fontWeight: 500, letterSpacing: '.08em',
              padding: '13px 28px', borderRadius: '5px',
              textDecoration: 'none', display: 'inline-block'
            }}>
              VER COLECCIÓN
            </Link>
            <Link to="/cart" style={{
              background: 'transparent', color: '#F7F4EF',
              fontSize: '12px', fontWeight: 500, letterSpacing: '.08em',
              padding: '13px 28px', borderRadius: '5px',
              border: '0.5px solid #2D2D2D',
              textDecoration: 'none', display: 'inline-block'
            }}>
              MI CARRITO
            </Link>
          </div>
        </div>
      </section>

      {/* Banda de confianza */}
      <div style={{
        background: '#E63946', padding: '12px 24px',
        display: 'flex', justifyContent: 'center', gap: '40px', flexWrap: 'wrap'
      }}>
        {['Envío gratis desde $50', 'Devoluciones en 30 días', 'Pago seguro', 'Atención 24/7'].map((item) => (
          <span key={item} style={{
            color: '#fff', fontSize: '11px',
            fontWeight: 500, letterSpacing: '.06em'
          }}>
            {item}
          </span>
        ))}
      </div>

      {/* Catálogo */}
      <section style={{ maxWidth: '1200px', margin: '0 auto', padding: '64px 24px' }}>
        <div style={{
          display: 'flex', alignItems: 'flex-end',
          justifyContent: 'space-between', marginBottom: '36px',
          flexWrap: 'wrap', gap: '16px'
        }}>
          <div>
            <div style={{
              fontSize: '10px', fontWeight: 500, letterSpacing: '.12em',
              color: '#E63946', marginBottom: '8px'
            }}>
              CATÁLOGO
            </div>
            <h2 style={{
              color: '#1A1A1A', fontSize: '32px',
              fontWeight: 500, letterSpacing: '-.01em'
            }}>
              Todos los productos
            </h2>
          </div>
          <Link to="/shop" style={{
            color: '#6B6B6B', fontSize: '12px',
            letterSpacing: '.06em', textDecoration: 'none',
            borderBottom: '0.5px solid #9E9E9E', paddingBottom: '2px'
          }}>
            VER TODO →
          </Link>
        </div>

        <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'flex-end' }}>
          <label style={{ width: '100%', maxWidth: '420px' }}>
            <span style={{ display: 'block', color: '#6B6B6B', fontSize: '12px', marginBottom: '8px' }}>
              Buscar por nombre o SKU
            </span>
            <input
              value={search}
              onChange={(event) => {
                setPage(1);
                setSearch(event.target.value);
              }}
              placeholder="Ej. camisa, SKU-001"
              style={{
                width: '100%',
                borderRadius: '12px',
                border: '1px solid #D9D2C7',
                background: '#FAF8F5',
                padding: '14px 16px',
                fontSize: '14px',
                outline: 'none',
              }}
            />
          </label>
        </div>

        {error && (
          <div style={{
            background: '#FFF0F1', border: '0.5px solid #E63946',
            borderRadius: '8px', padding: '12px 16px',
            fontSize: '13px', color: '#B82D38', marginBottom: '24px'
          }}>
            {error}
          </div>
        )}

        {loading ? (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: '16px'
          }}>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} style={{
                background: '#EEEAE3', borderRadius: '10px',
                height: '320px', border: '0.5px solid #E2DDD6'
              }} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '80px 24px',
            color: '#9E9E9E', fontSize: '14px'
          }}>
            No hay productos disponibles aún
          </div>
        ) : (
          <>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: '16px'
            }}>
              {products.map((product) => (
                <Card key={product.id} product={product} />
              ))}
            </div>
            {pagination ? (
              <div style={{ marginTop: '24px' }}>
                <Pagination
                  page={pagination.page}
                  totalPages={pagination.totalPages}
                  total={pagination.total}
                  limit={pagination.limit}
                  onPageChange={setPage}
                  label="productos"
                />
              </div>
            ) : null}
          </>
        )}
      </section>

      {/* Banner CTA inferior */}
      {!isAuthenticated ? (
        <section style={{
          background: '#1A1A1A', margin: '0 24px 64px',
          borderRadius: '16px', padding: '48px 40px',
          maxWidth: '1152px', marginLeft: 'auto', marginRight: 'auto'
        }}>
        <div style={{
          display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', flexWrap: 'wrap', gap: '24px'
        }}>
          <div>
            <div style={{
              fontSize: '10px', fontWeight: 500, letterSpacing: '.12em',
              color: '#E63946', marginBottom: '8px'
            }}>
              ÚNETE
            </div>
            <h3 style={{
              color: '#F7F4EF', fontSize: '24px',
              fontWeight: 500, letterSpacing: '-.01em'
            }}>
              Crea tu cuenta y compra más fácil
            </h3>
            <p style={{ color: '#6B6B6B', fontSize: '13px', marginTop: '6px' }}>
              Guarda tus direcciones, sigue tus pedidos y más.
            </p>
          </div>
          <Link to="/register" style={{
            background: '#E63946', color: '#fff',
            fontSize: '12px', fontWeight: 500, letterSpacing: '.08em',
            padding: '13px 28px', borderRadius: '5px',
            textDecoration: 'none', whiteSpace: 'nowrap'
          }}>
            CREAR CUENTA
          </Link>
        </div>
        </section>
      ) : null}

    </div>
  );
}