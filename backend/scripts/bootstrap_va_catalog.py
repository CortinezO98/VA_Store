
import os
import sys
from pathlib import Path

sys.path.insert(
    0, str(Path(__file__).resolve().parents[1])
)

from sqlalchemy import text
from app.core.config import settings
from app.db.session import SessionLocal, engine
from app.models.models import Category, Location, LocationType

CATEGORIES = [{'slug': 'electrodomesticos',
  'name': 'Electrodomésticos',
  'description': 'Soluciones para equipar tu hogar y facilitar tus actividades '
                 'diarias.'},
 {'slug': 'hogar-y-mesa',
  'name': 'Hogar y mesa',
  'description': 'Encuentra productos prácticos para la cocina, la mesa y el '
                 'hogar.'},
 {'slug': 'ferreteria',
  'name': 'Ferretería',
  'description': 'Herramientas y elementos para tus proyectos de mantenimiento '
                 'y reparación.'},
 {'slug': 'deportes',
  'name': 'Deportes',
  'description': 'Productos para actividades deportivas, recreación y '
                 'movilidad.'},
 {'slug': 'papeleria',
  'name': 'Papelería',
  'description': 'Artículos para el estudio, la oficina y tus actividades '
                 'cotidianas.'},
 {'slug': 'repuestos',
  'name': 'Repuestos',
  'description': 'Encuentra componentes y repuestos según las referencias '
                 'disponibles.'}]


def main():

    if os.environ.get("VA_STORE_CATALOG_BOOTSTRAP") != "yes":
        raise RuntimeError("Bootstrap comercial no autorizado")

    if os.environ.get("VA_STORE_INSTANCE") != "va_store_local":
        raise RuntimeError("Instancia VA_Store no confirmada")

    if settings.ENVIRONMENT != "development":
        raise RuntimeError("Solo entorno local de desarrollo")

    if (
        engine.url.host != "va-db"
        or engine.url.database != "va_store"
    ):
        raise RuntimeError("Base de datos VA_Store no confirmada")

    db = SessionLocal()

    try:

        database = db.execute(
            text("SELECT DATABASE()")
        ).scalar_one()

        if database != "va_store":
            raise RuntimeError("Base activa inesperada")

        created = 0

        for index, item in enumerate(CATEGORIES):

            existing = db.query(Category).filter(
                Category.slug == item["slug"]
            ).first()

            if existing:
                continue

            db.add(Category(
                name=item["name"],
                slug=item["slug"],
                description=item["description"],
                active=True,
                sort_order=index,
            ))

            created += 1

        web_location = db.query(Location).filter(
            Location.type == LocationType.WEB
        ).first()

        if not web_location:

            db.add(Location(
                name="Tienda Web",
                type=LocationType.WEB,
                active=True,
            ))

        db.commit()

        print("Categorias nuevas:", created)
        print("Ubicacion web disponible")
        print("No se crearon productos ni usuarios")

    except Exception:

        db.rollback()
        raise

    finally:

        db.close()


if __name__ == "__main__":
    main()
