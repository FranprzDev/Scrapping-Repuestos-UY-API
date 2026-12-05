# RepuestoShop: seguimiento de implementación

## Base y restricciones

Base del scraper: e2a03d4530bdd3dd3af3e5b82b7b6225415ae671.
Rama: codex/security-phase1-20261205. Desarrollo y pruebas locales solamente.
No desplegar, fusionar, migrar producción, modificar inventario ni enviar operaciones ML sin autorización expresa.
No iniciar tareas del agente de Lovable. Preservar los worktrees anteriores.

## Fase 1: primer incremento

Implementado: guard del controlador de scraping; las once rutas POST requieren permiso explícito. Lecturas GET/HEAD se conservan. Falta de configuración o credenciales rechaza en todos los entornos. Comparación de credenciales mediante hashes y timingSafeEqual. Registro de decisión con permiso y handler, sin tokens ni cuerpos.

Permisos independientes: scrape, sync, admin y destructive. Tokens distintos deben configurarse exclusivamente en servidor:

- SCRAPING_SCRAPE_TOKEN: scrape, crawl, extract, catalog/run y accesos rápidos.
- SCRAPING_SYNC_TOKEN: refresh, refresh-existing-links y production/run. INVENTORY_REFRESH_TOKEN se admite como alternativa únicamente cuando no existe el token específico de sync.
- SCRAPING_ADMIN_TOKEN: compatibility-refresh.
- SCRAPING_DESTRUCTIVE_TOKEN y SCRAPING_RESET_ENABLED=true: reset. Desactivado por defecto incluso con token válido.

Autenticación: Authorization: Bearer con el token del permiso. El header heredado x-inventory-refresh-token se conserva únicamente para sync. Una cabecera Authorization inválida no puede usar el fallback.

No es un incremento listo para desplegar: falta terminar el inventario de consumidores y adaptar sus llamadas desde funciones de servidor. Nunca agregar los tokens a VITE_* ni al HTML o JavaScript del navegador. La interfaz HTML del scraper inspeccionada utiliza consultas GET; aún debe completarse la revisión de consumidores externos.

Verificado inicialmente: compilación y dos pruebas locales de permisos y cobertura de todas las rutas mutantes. Pendiente: pruebas HTTP completas de guard, abuso, límites, concurrencia y permisos insuficientes; auditoría durable de ejecución y resultado; revisión restante de app y webhooks. Los logs actuales registran autorización, no constituyen una auditoría durable de ejecución.

Sin migraciones ni dependencias nuevas. Impacto previsto: una comprobación criptográfica local por solicitud mutante; sin consultas adicionales a la base. No se midió rendimiento.

Reversión local: revertir el commit de este incremento. Producción permanece intacta. Revertir una protección en producción requeriría evaluar la reapertura de las rutas vulnerables.

## Fases posteriores pendientes

2. Tipos y dependencias: conservar ea6b30b de la app; clasificar avisos y corregir de manera compatible.
3. Catálogo: excluir las once categorías Feyvi históricas conservando registros.
4. Sincronización: cursor estable, cobertura, outbox y emisión HMAC; medir capacidad antes de elegir lotes.
5. Programación por proveedor: frecuencias objetivo configurables, sin activar producción.
6. Cambios y anomalías: inventario válido, cuarentena y protección contra bajas masivas.
7. Proveedores equivalentes: relaciones aprobadas, identidad permanente.
8. Motor de precios: configuración existente y simulación sin cambios reales.
9. ML: observaciones atómicas y permisos por categoría; conservar históricos y resultados inciertos.
10. Stock y precios ML: cola y simulación exclusivamente.
11. Panel y métricas: controles efectivos del servidor.
12. Buscador y compatibilidades: evidencia técnica y aprobación humana separadas.
13. Pruebas integrales sobre un proveedor en entorno temporal autorizado.
14. Preparar despliegue revisable, sin ejecutarlo.
15. Activación progresiva únicamente con autorización posterior.
