import { FEYVI_CATALOG_SITES } from '../domain/feyvi';
import { IsArray, IsInt, IsOptional, IsUrl, Min } from 'class-validator';

export const BASE_CATALOG_SITES = [
  'https://taxitor.uy/articulos/filtro/1/-/-/',
  'https://acesur.uy/escritorio/ofertas/INTERNET',
  'https://www.chaparei.com/productos/',
] as const;

export const GRFRENOS_CATALOG_SITES = [
  'https://www.grfrenos.uy/home/',
] as const;

export const SELVIR_CATALOG_SITES = [
  'https://www.selvir.com.uy/accesorios/',
  'https://www.selvir.com.uy/aceites/',
  'https://www.selvir.com.uy/arranques-y-alternadores/',
  'https://www.selvir.com.uy/bombas/',
  'https://www.selvir.com.uy/carroceria/',
  'https://www.selvir.com.uy/correas/',
  'https://www.selvir.com.uy/diferencial-y-cardan/',
  'https://www.selvir.com.uy/direccion/',
  'https://www.selvir.com.uy/filtros-y-soportes/',
  'https://www.selvir.com.uy/freno-y-embrague/',
  'https://www.selvir.com.uy/general/',
  'https://www.selvir.com.uy/herramientas/',
  'https://www.selvir.com.uy/lamparas/',
  'https://www.selvir.com.uy/limpieza-y-mantenimiento-del-vehiculo/',
  'https://www.selvir.com.uy/limpieza-cuidado-y-emergencia/',
  'https://www.selvir.com.uy/mangones-y-canos/',
  'https://www.selvir.com.uy/motor/',
  'https://www.selvir.com.uy/neumaticos/',
  'https://www.selvir.com.uy/otros/',
  'https://www.selvir.com.uy/sensores/',
  'https://www.selvir.com.uy/suspension/',
  'https://www.selvir.com.uy/tanques-y-flotadores/',
] as const;

export { FEYVI_CATALOG_SITES } from '../domain/feyvi';

export const EUROPARTS_CATALOG_SITES = [
  'https://www.europarts.com.uy/es/search?recordsize=100',
] as const;

export const NEW_CATALOG_SITES = [
  'https://www.multishop.com.uy/',
  'https://cymaco.com.uy/catalogo',
  'https://www.familcar.com/',
  'https://larrique.com.uy/repuestos-autopartes/1',
  'https://www.yaguaron.com.uy/',
  'https://repuestosavenida.com.uy/productos/',
  'https://www.italur.com/',
  'https://mirvic.com.uy/',
  'https://diegoradiadores.com.uy/tienda/',
  'https://www.leoradiadores.com.uy/collections/all',
] as const;

export const DEFAULT_CATALOG_SITES = [...BASE_CATALOG_SITES, ...GRFRENOS_CATALOG_SITES, ...SELVIR_CATALOG_SITES, ...FEYVI_CATALOG_SITES, ...EUROPARTS_CATALOG_SITES, ...NEW_CATALOG_SITES] as const;

export class CatalogScrapeRequestDto {
  @IsOptional()
  @IsArray()
  @IsUrl({}, { each: true })
  urls?: string[];

  @IsOptional()
  @IsInt()
  @Min(1)
  maxPagesPerSite?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  maxProductsPerSite?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  siteConcurrency?: number;

  @IsOptional()
  @IsArray()
  acesurRubros?: string[];
}

export class SingleSiteCatalogScrapeRequestDto {
  @IsUrl()
  url!: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  maxPages?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  maxProducts?: number;
}

export class PurgeSiteDataRequestDto {
  @IsUrl()
  site!: string;
}

