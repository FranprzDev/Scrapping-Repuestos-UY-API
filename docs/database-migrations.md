# Migraciones de base de datos

## Regla del proyecto

Todo cambio de estructura o transformación persistente de datos debe realizarse mediante una migración versionada en `migrations/` con `node-pg-migrate`.

Esto incluye:

- crear, modificar o eliminar tablas y columnas;
- agregar índices, claves foráneas o restricciones `UNIQUE`;
- normalizar, completar, deduplicar o eliminar datos existentes;
- cambiar valores que deban persistir entre despliegues.

No se deben colocar migraciones dentro de `PostgresService`, `onModuleInit`, el arranque de NestJS, schedulers ni endpoints. Los métodos `ensure*` existentes son compatibilidad histórica y no deben ampliarse con nuevas evoluciones del esquema.

## Crear una migración

Desde la raíz del proyecto:

```bash
pnpm exec node-pg-migrate create nombre_descriptivo
```

La migración debe implementar `up` y, cuando sea técnicamente posible, `down`.

```js
exports.up = (pgm) => {
  pgm.addColumn('tabla', {
    nueva_columna: { type: 'text' },
  });
};

exports.down = (pgm) => {
  pgm.dropColumn('tabla', 'nueva_columna');
};
```

Para transformaciones complejas se puede usar `pgm.sql(...)`. La migración debe ser determinista y debe conservar una regla clara para decidir qué datos permanecen.

## Ejecutar localmente

```bash
pnpm run db:up
pnpm run db:migrate
```

El comando `pnpm run dev:local` también inicia PostgreSQL, ejecuta las migraciones pendientes y luego levanta la aplicación.
`pnpm run dev` y `npm run dev` ejecutan las migraciones pendientes antes de iniciar NestJS; requieren que PostgreSQL ya esté levantado.

`node-pg-migrate` registra cada ejecución en `pgmigrations`. Una migración aplicada no vuelve a ejecutarse.

## Recuperación del orden de octubre de 2026

`db:migrate` usa `scripts/db-migrate.cjs`, portable entre Windows y Linux. Requiere
`DATABASE_URL` en producción; el valor local predeterminado sigue siendo el de arriba.
No modifica migraciones antiguas ni reescribe `pgmigrations`.

La migración `1792167400000_improve_inventory_search_relevance` se incorporó después
de `1792167600000_clear_repuestosavenida_template_descriptions`. Una base que ya
había ejecutado esta última puede fallar con «Not run migration … is preceding
already run migration …». El runner acepta exclusivamente ese par invertido,
verifica SHA-256 de ambos archivos y exige que el resto del historial sea un prefijo
exacto del orden esperado. Mantiene el advisory lock durante comprobación y
ejecución y rechaza cualquier otro hueco, duplicado, archivo desconocido o cambio
del par histórico. No se debe usar `--no-check-order` de forma general.

Validación reproducible, después de `pnpm run build`, sobre PostgreSQL desechable:

```powershell
$env:TEST_DATABASE_URL='postgresql://postgres@127.0.0.1:55439/repuestos_stabilization'
$env:TEST_LEGACY_DATABASE_URL='postgresql://postgres@127.0.0.1:55439/repuestos_stabilization_legacy'
pnpm run test:migrations
```

El validador sólo acepta esos nombres de base en localhost. Crea bases ausentes,
representa el esquema legacy y reproduce tanto el orden normal como el error
histórico. Comprueba up, repetición sin pendientes, down y reaplicación, exclusión
entre conexiones y preservación de precio/SKU/disponibilidad. No elimina las bases.
Los datos de prueba quedan disponibles para inspección hasta detener/eliminar la
instancia temporal.

## Migraciones de estabilización

- `1796472000000_inventory_provider_pagination`: índices para páginas recientes y
  snapshot por proveedor, estadísticas de la expresión host y `ANALYZE`. No modifica
  productos. El validador usa `EXPLAIN ANALYZE` sobre 20.000 filas locales y exige
  usar el índice adecuado sin ordenar todo el proveedor. Los tiempos locales no
  son una promesa de latencia de producción.
- `1796472100000_quarantine_feyvi_pagination_rows`: las URLs Feyvi terminadas en
  `page-N` son categorías. Conserva su JSON completo en una tabla de respaldo y
  sólo agrega `catalogQuality=placeholder` para que no salgan como productos.
  No elimina filas ni cambia precio, stock, SKU o fechas. El down restaura el JSON
  exacto y se niega a sobrescribir cambios concurrentes o filas desaparecidas.

Ambas usan transacción y un `lock_timeout` de 5 segundos. La creación de índices
puede bloquear escrituras mientras se construyen; una espera de lock excesiva o
un error cancela la migración y el predeploy. Dimensionar esa ventana al aprobar
el despliegue. El rollback conjunto de estas dos migraciones es:

```bash
pnpm run db:migrate -- down 2
```

Antes de aplicarlas, cuantificar la cuarentena prevista mediante esta consulta de
lectura y revisar que las URLs sean listados, no fichas físicas:

```sql
SELECT id, source_url, product->>'productName' AS name
FROM scraping_inventory
WHERE source_url ~* '^https?://(www\.)?feyvi\.com\.uy/repuestos/([^/?#]+/){1,2}page-[0-9]+/?$';
```

En CI, `stabilization-checks.yml` valida PostgreSQL temporal y construye la imagen
Docker. Esto no publica servicios ni ejecuta migraciones de producción.

## Despliegue en Railway

Railway ejecuta este paso antes de activar una nueva versión:

```bash
pnpm run db:migrate
```

El comando está definido como `preDeployCommand` en `railway.json`. Si una migración falla, el deploy debe detenerse antes de iniciar el nuevo código.

Las migraciones deben asumir que la versión anterior de la aplicación puede seguir atendiendo tráfico durante el pre-deploy. Cuando una transformación necesite bloquear escrituras, debe usar el nivel mínimo de bloqueo que mantenga la consistencia y permita lecturas siempre que sea posible.

## Validación obligatoria

Antes de publicar un cambio de base de datos:

1. Ejecutar la migración sobre un PostgreSQL temporal con datos representativos.
2. Comprobar el estado final de tablas, restricciones e índices.
3. Ejecutar nuevamente `pnpm run db:migrate` y confirmar que no quedan migraciones pendientes.
4. Ejecutar `pnpm test` y `pnpm run lint`.
5. Construir la imagen Docker cuando el cambio afecte el proceso de despliegue.
6. Documentar en el pull request el impacto esperado, bloqueos, pérdida de datos y estrategia de rollback.

## Criterios de seguridad

- Respaldar o medir los datos antes de una eliminación masiva.
- Evitar cambios destructivos sin una consulta previa que cuantifique el impacto.
- No editar una migración que ya fue aplicada en producción; crear una migración nueva.
- No depender de que una migración se ejecute desde una petición HTTP.
- No usar `DROP`, `TRUNCATE` o un `DELETE` amplio sin condiciones verificables.
- Hacer explícito cuando un rollback de esquema no puede recuperar datos eliminados.
