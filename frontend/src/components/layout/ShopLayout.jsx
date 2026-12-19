import { INITIAL_CATEGORIES } from '../../config/categories'
import { Outlet, Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import {ShoppingBag, UserRound, Search, Menu, X, Instagram, Heart, Facebook } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { categoriesApi, storefrontSettingsApi } from '../../services/api'
import SearchOverlay from '../shop/SearchOverlay'
import { BRAND } from '../../config/brand'
import MiniCartDrawer from '../shop/MiniCartDrawer'
import { useCartStore, useAuthStore, useWishlistStore } from '../../store'


export default function ShopLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [headerScrolled, setHeaderScrolled] = useState(() => typeof window !== 'undefined' && window.scrollY > 24)
  const [cartOpen, setCartOpen] = useState(false)
  const closeCart = useCallback(() => setCartOpen(false), [])
  const [searchOpen, setSearchOpen] = useState(false)
  const searchTriggerRef = useRef(null)
  const closeSearch = useCallback(() => setSearchOpen(false), [])
  const cartCount = useCartStore((s) => s.count())
  const wishlistCount = useWishlistStore((s) => s.items.length)
  const { data: storeSettings = {} } = useQuery({
    queryKey: ['storefront-settings-public'],
    queryFn: () => storefrontSettingsApi.public().then(({ data }) => data),
    staleTime: 15000,
    refetchInterval: 60000, // Permite activar o retirar campañas sin recargar la página.
  })
  const logo = storeSettings.logo_url
  const logoSrc = logo?.startsWith('/') ? `${import.meta.env.VITE_API_URL || ''}${logo}` : logo
  const storeName = storeSettings.store_name || BRAND.store_name
  const { data: categories = [], isSuccess: categoriesLoaded } = useQuery({
    queryKey: ['storefront-categories'],
    queryFn: () => categoriesApi.list().then((r) => r.data),
  })
  // La navegación principal no debe desaparecer mientras categorías se consultan.
  // Los enlaces conocidos no dependen de la consulta del catálogo.
  const activeCategories = Array.isArray(categories)
    ? categories.filter(c => c.active !== false) : []
  // La API es la fuente de categorias administradas.
  // Se conserva una navegacion inicial mientras se carga.
  const navigationCategories = categoriesLoaded || activeCategories.length
    ? activeCategories : INITIAL_CATEGORIES
  const searchableCategories = navigationCategories
  const { isAuthenticated, logout } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  // Header superpuesto únicamente en inicio con fotografía de portada publicada.
  const hasPublishedHero = Array.isArray(storeSettings.hero_images)
    && storeSettings.hero_images.some((url) => typeof url === 'string' && url.trim())
  const immersiveHeader = location.pathname === '/' && hasPublishedHero
  const headerTransparent = immersiveHeader && !headerScrolled && !menuOpen && !searchOpen

  useEffect(() => {
    const onScroll = () => setHeaderScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [location.pathname])

  useEffect(() => {
    const onSlash = event => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey ||
        event.target?.closest?.('input,textarea,select,[contenteditable="true"]')) return
      event.preventDefault()
      setSearchOpen(true)
      setMenuOpen(false)
    }
    document.addEventListener('keydown', onSlash)
    return () => document.removeEventListener('keydown', onSlash)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    setSearchOpen(false)
    setCartOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    if (!menuOpen && !searchOpen) return undefined
    const onEscape = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        setSearchOpen(false)
      }
    }
    document.addEventListener('keydown', onEscape)
    return () => document.removeEventListener('keydown', onEscape)
  }, [menuOpen, searchOpen])

  return (
    <div className="min-h-screen flex flex-col bg-white text-black">
      <a href="#store-main-content" className="store-skip-link">Saltar al contenido principal</a>
      <div className="editorial-announcement">
        {storeSettings.announcement || BRAND.announcement}
      </div>

      <header className={`editorial-header ${headerTransparent ? "store-header-overlay" : ""} ${immersiveHeader ? "store-header-immersive" : ""}`}>
        <div className="editorial-header-inner">
          <Link to="/" className="editorial-logo store-brand-lockup" aria-label={`${storeName}, inicio`}>
            {logoSrc ? <img src={logoSrc} alt={storeName} className="store-custom-header-logo" /> : (
              <>
                <span className="store-brand-name">{BRAND.short_name}<small>{BRAND.short_suffix}</small></span>
              </>
            )}
          </Link>
          <nav className="editorial-nav" aria-label="Navegación principal">
            <NavLink to="/" end>INICIO</NavLink>
            <NavLink to="/catalogo">CATÁLOGO</NavLink>
            {navigationCategories.slice(0, 4).map((cat) => (
              <Link key={cat.slug} to={`/catalogo?categoria=${encodeURIComponent(cat.slug)}`}>{cat.name.toUpperCase()}</Link>
            ))}
            <Link to="/catalogo?sort=newest">NOVEDADES</Link>
            <Link to="/catalogo?featured=true" className="editorial-sale">DESTACADOS</Link>
          </nav>
          <div className="editorial-actions">
            <button ref={searchTriggerRef} type="button" onClick={() => { setSearchOpen((v) => !v); setMenuOpen(false) }}
              aria-label="Buscar productos" aria-controls="store-search-panel" aria-expanded={searchOpen}>
              <Search size={19} strokeWidth={1.5} />
            </button>
            <Link to={isAuthenticated ? '/mi-cuenta' : '/login'}
              aria-label={isAuthenticated ? 'Mi cuenta' : 'Iniciar sesión'}>
              <UserRound size={19} strokeWidth={1.5} />
            </Link>
            <Link to="/favoritos" className="editorial-bag" aria-label={`Ver favoritos, ${wishlistCount} productos`}>
              <Heart size={19} strokeWidth={1.5} />
              {wishlistCount > 0 && <span>{wishlistCount > 99 ? '99+' : wishlistCount}</span>}
            </Link>
            <button type="button" className="editorial-bag"
              onClick={() => { setCartOpen(true); setSearchOpen(false); setMenuOpen(false) }}
              aria-controls="store-mini-cart" aria-expanded={cartOpen}
              aria-label={`Abrir mini-carrito, ${cartCount} unidades`}>
              <ShoppingBag size={19} strokeWidth={1.5} />
              {cartCount > 0 && <span>{cartCount > 99 ? '99+' : cartCount}</span>}
            </button>
            <button type="button" className="editorial-menu-toggle lg:hidden"
              onClick={() => { setMenuOpen((v) => !v); setSearchOpen(false) }}
              aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'} aria-controls="store-mobile-menu" aria-expanded={menuOpen}>
              {menuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav id="store-mobile-menu" className="editorial-mobile-nav" aria-label="Menú móvil">
            <Link to="/catalogo" onClick={() => setMenuOpen(false)}>VER TODO EL CATÁLOGO</Link>
            <Link to="/" onClick={() => setMenuOpen(false)}>INICIO</Link>
            {navigationCategories.map((cat) => (
              <Link key={cat.slug} to={`/catalogo?categoria=${cat.slug}`}
                onClick={() => setMenuOpen(false)}>{cat.name.toUpperCase()}</Link>
            ))}
            <Link to="/catalogo?sort=newest" onClick={() => setMenuOpen(false)}>NOVEDADES</Link>
            <Link to="/catalogo?featured=true" onClick={() => setMenuOpen(false)}>DESTACADOS</Link>
            <Link to="/favoritos" onClick={() => setMenuOpen(false)}>MIS FAVORITOS</Link>
            {isAuthenticated && <button type="button" onClick={() => { logout(); setMenuOpen(false); navigate('/') }}>CERRAR SESIÓN</button>}
          </nav>
        )}
      </header>

      <SearchOverlay open={searchOpen} onClose={closeSearch}
        categories={searchableCategories} returnFocusRef={searchTriggerRef}/>
      <main id="store-main-content" tabIndex={-1} className="flex-1"><Outlet /></main>

      <footer className="editorial-footer store-footer-compact va-footer">
        <div className="store-footer-main">
          <div className="store-footer-brand">
            <Link to="/" className="editorial-logo store-brand-lockup store-brand-light"
              aria-label={`${storeName}, volver al inicio`}>
              {logoSrc ? <img src={logoSrc} alt={storeName} className="store-custom-header-logo va-footer-logo" /> : <span className="store-brand-name">{BRAND.short_name}<small>{BRAND.short_suffix}</small></span>}
            </Link>
            <p>{BRAND.tagline}</p>
          </div>

          <nav className="va-footer-col" aria-label="Enlaces rápidos">
            <h2>Menú</h2>

            <Link to="/">Inicio</Link>
            <Link to="/catalogo">Tienda</Link>
            <Link to="/mi-cuenta">Mis pedidos</Link>
            <Link to="/carrito">Carrito</Link>
            <Link to="/favoritos">Favoritos</Link>
          </nav>

          <div className="va-footer-col" aria-label="Contacto y redes sociales">
            <h2>Contacto</h2>

            {storeSettings.contact_address && (
              <p>{storeSettings.contact_address}</p>
            )}

            {storeSettings.contact_phone && (
              <a href={`tel:${String(storeSettings.contact_phone).replace(/[^\d+]/g, '')}`}>
                Cel: {storeSettings.contact_phone}
              </a>
            )}

            {storeSettings.contact_email && (
              <a href={`mailto:${storeSettings.contact_email}`}>
                Correo: {storeSettings.contact_email}
              </a>
            )}

            {storeSettings.contact_hours && (
              <p>Horarios: {storeSettings.contact_hours}</p>
            )}

            {storeSettings.contact_whatsapp && (
              <a
                className="va-whatsapp"
                href={`https://wa.me/${String(storeSettings.contact_whatsapp).replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer">
                Conversamos por WhatsApp
              </a>
            )}

            {!storeSettings.contact_address &&
             !storeSettings.contact_phone &&
             !storeSettings.contact_email &&
             !storeSettings.contact_whatsapp && (
                <p>Información de contacto pendiente de configurar.</p>
            )}

            <div className="va-footer-social">

              {storeSettings.facebook_url && (
                <a href={storeSettings.facebook_url}
                  target="_blank" rel="noopener noreferrer"><Facebook size={17} aria-hidden="true" /> 
                  Facebook
                </a>
              )}

              {storeSettings.instagram_url && (
                <a href={storeSettings.instagram_url}
                  target="_blank" rel="noopener noreferrer">
                  <Instagram size={17} aria-hidden="true" /> Instagram
                </a>
              )}

              {storeSettings.tiktok_url && (
                <a href={storeSettings.tiktok_url}
                  target="_blank" rel="noopener noreferrer">
                  TikTok
                </a>
              )}

            </div>
          </div>

          <nav className="va-footer-col"
            aria-label="Información legal y políticas de la tienda">

            <h2>Información legal</h2>

            <Link to="/politicas/terminos">
              Términos y condiciones
            </Link>

            <Link to="/politicas/envios">
              Políticas de envío y devoluciones
            </Link>

            <Link to="/politicas/privacidad">
              Tratamiento de datos
            </Link>

            <a href="https://www.sic.gov.co/"
              target="_blank" rel="noopener noreferrer">
              Superintendencia de Industria y Comercio
            </a>

          </nav>
        </div>

        <div className="store-footer-bottom">
          <span className="store-footer-copyright">
            © {new Date().getFullYear()} {storeName}
            {' · CF COMERCIAL ZOMAC S.A.S. · NIT 901563772-1 · Todos los derechos reservados.'}
          </span>
        </div>
      </footer>
      <MiniCartDrawer open={cartOpen} onClose={closeCart}/>
    </div>
  )
}
