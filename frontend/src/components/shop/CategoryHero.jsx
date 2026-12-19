import { BRAND } from '../../config/brand'
import { INITIAL_CATEGORIES } from '../../config/categories'
import { Link } from 'react-router-dom'

const API_URL = import.meta.env.VITE_API_URL || ''
function src(url) { return url?.startsWith('/') ? API_URL + url : url }
export default function CategoryHero({ category, categorySlug = '', featured = false }) {
  const slug = category?.slug || categorySlug
  const initialCategory = INITIAL_CATEGORIES.find(item => item.slug === slug)
  const FALLBACK_NAMES = Object.fromEntries(INITIAL_CATEGORIES.map(({ slug, name }) => [slug, name]))
  const name = category?.name || (Object.hasOwn(FALLBACK_NAMES, slug) ? FALLBACK_NAMES[slug] : '') || (slug ? slug.replace(/-/g, ' ') : featured ? 'Destacados' : 'Catálogo')
  // Descripciones que solo repiten el nombre no son contenido editorial útil.
  const storedDescription = typeof category?.description === 'string' ? category.description.trim() : ''
  const description = storedDescription && storedDescription.toLocaleLowerCase('es') !== name.toLocaleLowerCase('es')
    ? storedDescription : initialCategory?.description || BRAND.seo_description
  const image = category?.image_url || category?.image || ''
  return <section className="hj-catalog-hero" aria-label={`Colección ${name}`}>
    <div className="hj-catalog-hero-copy">
      <nav aria-label="Ruta de navegación" className="hj-catalog-breadcrumb">
        <Link to="/">Inicio</Link><span aria-hidden="true">/</span>
        {slug ? <><Link to="/catalogo">Catálogo</Link><span aria-hidden="true">/</span><strong>{name}</strong></> : <strong>Catálogo</strong>}
      </nav>
      <h1>{name.toUpperCase()}<span>.</span></h1>
      <p>{description}</p>
    </div>
    {image && <div className="hj-catalog-hero-image">
      <img src={src(image)} alt={`Colección ${name}`} loading="eager"
        onError={event => { event.currentTarget.parentElement.hidden = true }}/>
    </div>}
  </section>
}
