import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { clearCart as clearCartAPI, removeFromCart, viewCart } from '../../api/cart';
import type { Cart } from '../../types';

export default function Cart() {
  const navigate = useNavigate();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const { data } = await viewCart();
        setCart(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'No se pudo cargar el carrito');
      } finally {
        setLoading(false);
      }
    };
    void fetchCart();
  }, []);

  const handleRemoveItem = async (productId: string) => {
    try {
      await removeFromCart(productId);
      setCart((prev) =>
        prev ? { ...prev, items: prev.items.filter((i) => i.productId !== productId) } : null
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo eliminar el producto');
    }
  };

  const handleClearCart = async () => {
    try {
      await clearCartAPI();
      setCart((prev) => (prev ? { ...prev, items: [] } : null));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo limpiar el carrito');
    }
  };

  const total = cart?.items.reduce(
    (sum, item) => sum + item.quantity * Number(item.priceSnapshot), 0
  ) ?? 0;

  if (loading) {
    return (
      <div style={{
        background: '#F7F4EF', minHeight: '100vh',
        display: 'flex', alignItems: 'center', justifyContent: 'center'
      }}>
        <p style={{ color: '#9E9E9E', fontSize: '13px', letterSpacing: '.06em' }}>
          CARGANDO CARRITO...
        </p>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div style={{
        background: '#F7F4EF', minHeight: '100vh',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '24px'
      }}>
        <div style={{ textAlign: 'center', maxWidth: '400px' }}>
          <div style={{
            fontSize: '48px', marginBottom: '16px',
            color: '#E2DDD6'
          }}>∅</div>
          <h2 style={{
            color: '#1A1A1A', fontSize: '24px',
            fontWeight: 500, letterSpacing: '-.01em', marginBottom: '8px'
          }}>
            Tu carrito está vacío
          </h2>
          <p style={{ color: '#6B6B6B', fontSize: '13px', marginBottom: '24px' }}>
            Agrega productos desde la tienda para continuar.
          </p>
          <Link to="/shop" style={{
            background: '#E63946', color: '#fff',
            fontSize: '11px', fontWeight: 500, letterSpacing: '.08em',
            padding: '12px 24px', borderRadius: '4px',
            textDecoration: 'none', display: 'inline-block'
          }}>
            IR A LA TIENDA
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: '#F7F4EF', minHeight: '100vh', padding: '48px 24px' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>

        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'flex-end',
          justifyContent: 'space-between', marginBottom: '36px',
          flexWrap: 'wrap', gap: '16px'
        }}>
          <div>
            <div style={{
              fontSize: '10px', fontWeight: 500, letterSpacing: '.12em',
              color: '#E63946', marginBottom: '6px'
            }}>
              CARRITO
            </div>
            <h1 style={{
              color: '#1A1A1A', fontSize: '32px',
              fontWeight: 500, letterSpacing: '-.01em'
            }}>
              Tu selección
            </h1>
          </div>
          <button
            onClick={() => navigate('/checkout')}
            style={{
              background: '#E63946', color: '#fff',
              fontSize: '11px', fontWeight: 500, letterSpacing: '.08em',
              padding: '12px 24px', borderRadius: '4px', border: 'none',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#FF5A65'}
            onMouseLeave={(e) => e.currentTarget.style.background = '#E63946'}
          >
            IR A CHECKOUT
          </button>
        </div>

        {error && (
          <div style={{
            background: '#FFF0F1', border: '0.5px solid #E63946',
            borderRadius: '8px', padding: '12px 16px',
            fontSize: '13px', color: '#B82D38', marginBottom: '20px'
          }}>
            {error}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '24px', alignItems: 'start' }}>

          {/* Lista de productos */}
          <div style={{
            background: '#EEEAE3', borderRadius: '12px',
            border: '0.5px solid #E2DDD6', overflow: 'hidden'
          }}>
            {/* Encabezado tabla */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 80px 100px 100px 60px',
              padding: '14px 20px',
              borderBottom: '0.5px solid #E2DDD6',
              fontSize: '10px', fontWeight: 500,
              letterSpacing: '.08em', color: '#9E9E9E'
            }}>
              <span>PRODUCTO</span>
              <span style={{ textAlign: 'center' }}>CANT.</span>
              <span style={{ textAlign: 'right' }}>PRECIO</span>
              <span style={{ textAlign: 'right' }}>SUBTOTAL</span>
              <span></span>
            </div>

            {cart.items.map((item, index) => (
              <div key={item.id} style={{
                display: 'grid',
                gridTemplateColumns: '1fr 80px 100px 100px 60px',
                padding: '16px 20px', alignItems: 'center',
                borderBottom: index < cart.items.length - 1
                  ? '0.5px solid #E2DDD6' : 'none'
              }}>
                <div>
                  <div style={{
                    fontSize: '12px', fontWeight: 500,
                    color: '#1A1A1A', letterSpacing: '.04em',
                    textTransform: 'uppercase'
                  }}>
                    {item.product.name}
                  </div>
                  <div style={{
                    fontSize: '10px', color: '#9E9E9E',
                    marginTop: '2px', letterSpacing: '.02em'
                  }}>
                    {item.product.sku}
                  </div>
                </div>

                <div style={{
                  textAlign: 'center', fontSize: '13px',
                  fontWeight: 500, color: '#1A1A1A'
                }}>
                  {item.quantity}
                </div>

                <div style={{
                  textAlign: 'right', fontSize: '13px', color: '#6B6B6B'
                }}>
                  ${Number(item.priceSnapshot).toFixed(2)}
                </div>

                <div style={{
                  textAlign: 'right', fontSize: '13px',
                  fontWeight: 500, color: '#1A1A1A'
                }}>
                  ${(item.quantity * Number(item.priceSnapshot)).toFixed(2)}
                </div>

                <div style={{ textAlign: 'right' }}>
                  <button
                    onClick={() => handleRemoveItem(item.productId)}
                    style={{
                      background: 'none', border: 'none',
                      color: '#9E9E9E', cursor: 'pointer',
                      fontSize: '16px', padding: '4px',
                      lineHeight: 1
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.color = '#E63946'}
                    onMouseLeave={(e) => e.currentTarget.style.color = '#9E9E9E'}
                    title="Eliminar"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Resumen */}
          <div style={{
            background: '#1A1A1A', borderRadius: '12px',
            padding: '24px', position: 'sticky', top: '24px'
          }}>
            <div style={{
              fontSize: '10px', fontWeight: 500,
              letterSpacing: '.12em', color: '#6B6B6B', marginBottom: '20px'
            }}>
              RESUMEN
            </div>

            <div style={{
              borderBottom: '0.5px solid #2D2D2D', paddingBottom: '16px', marginBottom: '16px'
            }}>
              {cart.items.map((item) => (
                <div key={item.id} style={{
                  display: 'flex', justifyContent: 'space-between',
                  marginBottom: '8px'
                }}>
                  <span style={{
                    fontSize: '12px', color: '#9E9E9E',
                    letterSpacing: '.02em'
                  }}>
                    {item.product.name} × {item.quantity}
                  </span>
                  <span style={{ fontSize: '12px', color: '#F7F4EF' }}>
                    ${(item.quantity * Number(item.priceSnapshot)).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div style={{
              display: 'flex', justifyContent: 'space-between',
              alignItems: 'baseline', marginBottom: '24px'
            }}>
              <span style={{
                fontSize: '11px', fontWeight: 500,
                letterSpacing: '.08em', color: '#6B6B6B'
              }}>
                TOTAL
              </span>
              <span style={{
                fontSize: '24px', fontWeight: 500, color: '#F7F4EF'
              }}>
                ${total.toFixed(2)}
              </span>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              style={{
                width: '100%', background: '#E63946', color: '#fff',
                fontSize: '11px', fontWeight: 500, letterSpacing: '.08em',
                padding: '13px', borderRadius: '4px', border: 'none',
                cursor: 'pointer', marginBottom: '10px'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = '#FF5A65'}
              onMouseLeave={(e) => e.currentTarget.style.background = '#E63946'}
            >
              PROCEDER AL PAGO
            </button>

            <button
              onClick={handleClearCart}
              style={{
                width: '100%', background: 'transparent', color: '#6B6B6B',
                fontSize: '11px', fontWeight: 500, letterSpacing: '.08em',
                padding: '11px', borderRadius: '4px',
                border: '0.5px solid #2D2D2D', cursor: 'pointer'
              }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = '#6B6B6B'}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = '#2D2D2D'}
            >
              LIMPIAR CARRITO
            </button>

            <Link to="/shop" style={{
              display: 'block', textAlign: 'center', marginTop: '14px',
              fontSize: '11px', color: '#6B6B6B', textDecoration: 'none',
              letterSpacing: '.04em'
            }}>
              ← Seguir comprando
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}