import { FEYVI_CATALOG_SITES, FEYVI_PRODUCT_URL_PATTERN } from './feyvi';

export type PreferredMethod = 'http' | 'api' | 'playwright-fallback';

export interface DomainRule {
  id: string;
  hostnames: string[];
  seedUrls?: string[];
  preferredMethod: PreferredMethod;
  preserveOutOfStock?: boolean;
  allowNonAutomotive?: boolean;
  productUrlPatterns: RegExp[];
  categoryUrlPatterns: RegExp[];
  excludeUrlPatterns: RegExp[];
  positiveAvailabilityTexts: string[];
  negativeAvailabilityTexts: string[];
  detailSelectors?: {
    title?: string[];
    price?: string[];
    description?: string[];
    brand?: string[];
    sku?: string[];
    image?: string[];
  };
}

export interface AdmittedHouse {
  id: string;
  label: string;
  canonicalHostname: string;
  hostnames: string[];
}
export const DOMAIN_RULES: DomainRule[] = [
  {
    id: 'mercadodelrepuesto',
    hostnames: [
      'mercadodelrepuesto.com',
      'www.mercadodelrepuesto.com',
    ],
    seedUrls: [
      'https://www.mercadodelrepuesto.com/?q=tapa%20cilindro',
    ],
    preferredMethod: 'http',
    preserveOutOfStock: true,
    productUrlPatterns: [
      /\/repuesto\/[0-9a-f-]{36}\/?$/i,
    ],
    categoryUrlPatterns: [
      /^https?:\/\/(?:www\.)?mercadodelrepuesto\.com\/\?(?=.*\bq=)/i,
    ],
    excludeUrlPatterns: [
      /\/carrito/i,
      /\/pedidos/i,
      /\/quienes-somos/i,
      /\/terminos-y-condiciones/i,
    ],
    positiveAvailabilityTexts: [
      'disponible',
      'agregar al carrito',
    ],
    negativeAvailabilityTexts: [
      'agotado',
      'sin stock',
      'no disponible',
    ],
    detailSelectors: {
      title: ['h1'],
      price: ['div.text-ink.leading-none'],
      image: ['img[src*="/fotos/"]'],
    },
  },
{
  id: 'centrorepuestos',
  hostnames: ['centrorepuestos.com.uy', 'www.centrorepuestos.com.uy'],
  seedUrls: ['http://www.centrorepuestos.com.uy/index.php?main_page=index'],
  preferredMethod: 'http',
  preserveOutOfStock: true,

  productUrlPatterns: [
    /[?&]main_page=product_info(?:&|$)/i,
    /[?&]products_id=\d+/i,
  ],

  categoryUrlPatterns: [
    /[?&]main_page=index(?:&|$)/i,
    /[?&]cPath=[\d_]+/i,
  ],

  excludeUrlPatterns: [
    /main_page=shopping_cart/i,
    /main_page=login/i,
    /main_page=checkout/i,
    /main_page=contact_us/i,
    /main_page=advanced_search/i,
  ],

  positiveAvailabilityTexts: [
    'agregar al carrito',
    'añadir al carrito',
    'comprar',
    'en stock',
    'disponible',
  ],

  negativeAvailabilityTexts: [
    'agotado',
    'sin stock',
    'no disponible',
    'out of stock',
  ],

  detailSelectors: {
    title: [
      'h1',
      '.productGeneral h1',
      '#productName',
    ],

    price: [
      '.productPrice',
      '.productSpecialPrice',
      '[class*="price"]',
      '[class*="precio"]',
    ],

    description: [
      '#productDescription',
      '.productGeneral',
      '[class*="description"]',
    ],

    sku: [
      '.productModel',
      '[class*="model"]',
      '[class*="codigo"]',
      '[class*="sku"]',
    ],

    image: [
      '#productMainImage img',
      '.productMainImage img',
      '.productGeneral img',
      'main img',
    ],
  },
},

  {
    id: 'taxitor',
    hostnames: ['taxitor.uy', 'www.taxitor.uy'],
    seedUrls: ['https://taxitor.uy/articulos/filtro/1/-/-/'],
    preferredMethod: 'http',
    preserveOutOfStock: true,
    productUrlPatterns: [/\/articulos\/mostrar\//i],
    categoryUrlPatterns: [/\/articulos\/filtro\//i, /\/kits/i],
    excludeUrlPatterns: [/\/resources\//i, /\/terminos/i],
    positiveAvailabilityTexts: ['agregar al carrito', 'carrito'],
    negativeAvailabilityTexts: ['agotado', 'sin stock', 'out of stock', 'no disponible'],
    detailSelectors: {
      title: ['h1'],
      price: ['h1 + p', '.price', '[class*="precio"]'],
      image: ['main img', '.carousel img'],
    },
  },
  {
    id: 'acesur',
    hostnames: ['acesur.uy', 'www.acesur.uy'],
    seedUrls: ['https://acesur.uy/escritorio/ofertas/INTERNET'],
    preferredMethod: 'api',
    preserveOutOfStock: true,
    productUrlPatterns: [],
    categoryUrlPatterns: [/\/escritorio\/ofertas\/internet/i],
    excludeUrlPatterns: [/\/escritorio\/home/i],
    positiveAvailabilityTexts: ['stock', 'disponible'],
    negativeAvailabilityTexts: ['sin stock', 'agotado', 'no comprable'],
  },
  {
    id: 'chaparei',
    hostnames: ['chaparei.com', 'www.chaparei.com'],
    seedUrls: ['https://www.chaparei.com/productos/'],
    preferredMethod: 'http',
    preserveOutOfStock: true,
    productUrlPatterns: [
      /\/catalogo\/[^/?#]+\/.+\/?$/i,
    ],
    categoryUrlPatterns: [
      /\/productos\/(?:productos\.php)?\?(?=.*\bm=\d+)/i,
      /\/productos\/?$/i,
      /\/catalogo\//i,
      /\/ofertas/i,
      /\/outlet/i,
    ],
    excludeUrlPatterns: [/\/mi-cuenta/i, /\/faq/i, /\/contacto/i, /mercadolibre/i],
    positiveAvailabilityTexts: ['comprar', 'agregar', 'iva inc.', 'en stock', 'disponible'],
    negativeAvailabilityTexts: ['agotado', 'sin stock', 'consultar', 'no disponible'],
    detailSelectors: {
      title: ['h1', 'h2'],
      brand: ['.copete_ficha', '[class*="copete"]', '[class*="marca"]'],
      price: ['#precio_ent_actual', '[itemprop="price"]', '.precio_cont_mas .entero', '.prod_preciomas .entero', '[class*="price"]', '[class*="precio"]'],
      description: ['article p', '.descripcion', '.summary p', '.copete_ficha'],
      image: ['main img', 'article img'],
    },
  },
  {
    id: 'grfrenos',
    hostnames: ['grfrenos.uy', 'www.grfrenos.uy'],
    seedUrls: ['https://www.grfrenos.uy/home/'],
    preferredMethod: 'http',
    preserveOutOfStock: true,
    productUrlPatterns: [/\/art-\d+\/?$/i],
    categoryUrlPatterns: [
      /\/buscardor\.php\?marcas=\d+---(?:&.*)?$/i,
      /\/marcas-\d+---(?:\?.*)?$/i,
    ],
    excludeUrlPatterns: [/\/contacto/i, /\/ingresar/i, /\/carrito/i, /\/mi-cuenta/i],
    positiveAvailabilityTexts: ['agregar al carrito', 'comprar'],
    negativeAvailabilityTexts: ['agotado', 'sin stock', 'out of stock', 'no disponible'],
    detailSelectors: {
      title: ['h1'],
      price: ['.precio', 'h4', '[class*="precio"]'],
      description: ['main p', '.copete_ficha', '.copete_f'],
      image: ['.producto__imagenes img', 'section.producto img'],
    },
  },
  {
    id: 'selvir',
    hostnames: ['selvir.com.uy', 'www.selvir.com.uy'],
    seedUrls: [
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
    ],
    preferredMethod: 'http',
    preserveOutOfStock: true,
    productUrlPatterns: [/\/product\//i],
    categoryUrlPatterns: [
      /\/product-category\//i,
      /\/ofertas\/?$/i,
      /\/page\/\d+\/?$/i,
      /\/(?:product-category\/)?accesorios\/?$/i,
      /\/(?:product-category\/)?aceites\/?$/i,
      /\/(?:product-category\/)?arranques-y-alternadores\/?$/i,
      /\/(?:product-category\/)?bombas\/?$/i,
      /\/(?:product-category\/)?carroceria\/?$/i,
      /\/(?:product-category\/)?correas\/?$/i,
      /\/(?:product-category\/)?diferencial-y-cardan\/?$/i,
      /\/(?:product-category\/)?direccion\/?$/i,
      /\/(?:product-category\/)?filtros-y-soportes\/?$/i,
      /\/(?:product-category\/)?freno-y-embrague\/?$/i,
      /\/(?:product-category\/)?general\/?$/i,
      /\/(?:product-category\/)?herramientas\/?$/i,
      /\/(?:product-category\/)?lamparas\/?$/i,
      /\/(?:product-category\/)?limpieza-y-mantenimiento-del-vehiculo\/?$/i,
      /\/(?:product-category\/)?limpieza-cuidado-y-emergencia\/?$/i,
      /\/(?:product-category\/)?mangones-y-canos\/?$/i,
      /\/(?:product-category\/)?motor\/?$/i,
      /\/(?:product-category\/)?neumaticos\/?$/i,
      /\/(?:product-category\/)?otros\/?$/i,
      /\/(?:product-category\/)?sensores\/?$/i,
      /\/(?:product-category\/)?suspension\/?$/i,
      /\/(?:product-category\/)?tanques-y-flotadores\/?$/i,
    ],
    excludeUrlPatterns: [/\/wp-json\//i, /\/wp-admin\//i, /\/carrito/i, /\/mi-cuenta/i, /\/marca\//i],
    positiveAvailabilityTexts: ['anadir al carrito', 'añadir al carrito', 'buy', 'agregar al carrito'],
    negativeAvailabilityTexts: ['agotado', 'sin stock', 'out of stock', 'no disponible'],
    detailSelectors: {
      title: ['h1.product_title', 'h1'],
      price: ['.price-number', '.product-info-price .price-number', '.product-info-price', '.summary .woocommerce-Price-amount', '[class*="price-number"]', '[class*="price"]'],
      description: ['#tab-description', '.woocommerce-product-details__short-description', '.summary p'],
      image: ['figure img', '.woocommerce-product-gallery img', 'meta[property="og:image"]'],
    },
  },
  {
    id: 'feyvi',
    hostnames: ['feyvi.com.uy', 'www.feyvi.com.uy'],
    seedUrls: [...FEYVI_CATALOG_SITES],
    preferredMethod: 'http',
    preserveOutOfStock: true,
    productUrlPatterns: [FEYVI_PRODUCT_URL_PATTERN],
    categoryUrlPatterns: [
      /^https?:\/\/(?:www\.)?feyvi\.com\.uy\/repuestos\/(?:[^/?#]+\/){1,2}(?:page-\d+\/)?$/i,
    ],
    excludeUrlPatterns: [/\/contacto/i, /\/mi-cuenta/i, /\/carrito/i, /[?&]dispatch=product_features\.add_product(?:&|$)/i, /[?&]items_per_page=/i],
    positiveAvailabilityTexts: ['agregar al carrito', 'comprar', 'anadir al carrito', 'añadir al carrito'],
    negativeAvailabilityTexts: ['agotado', 'sin stock', 'out of stock', 'no disponible'],
    detailSelectors: {
      title: ['h1.product-title', 'h1', '.product-title'],
      price: ['.ty-price', '.price', '[class*="price"]', '[class*="precio"]', '.ty-price .ty-price-num'],
      description: ['.product-description', 'main p', '.summary', '[class*="description"]'],
      sku: ['.ty-control-group__item', '.sku', 'body'],
      image: ['.ty-product-img img', '.product-image img', 'main img', 'meta[property="og:image"]'],
    },
  },
  {
    id: 'europarts',
    hostnames: ['europarts.com.uy', 'www.europarts.com.uy'],
    seedUrls: ['https://www.europarts.com.uy/es/search?recordsize=100'],
    preferredMethod: 'http',
    preserveOutOfStock: true,
    productUrlPatterns: [/\/es\/[^/?#]+\/product\/\d+\/?$/i],
    categoryUrlPatterns: [/\/es\/search(?:\?|$)/i],
    excludeUrlPatterns: [/\/cart/i, /\/checkout/i, /\/profile/i, /\/contact/i],
    positiveAvailabilityTexts: ['añadir al carrito', 'agregar al carrito', 'add to cart'],
    negativeAvailabilityTexts: ['agotado', 'sin stock', 'no disponible'],
  },
  {
    id: 'gebamotors',
    hostnames: ['gebamotors.com.uy', 'www.gebamotors.com.uy'],
    seedUrls: ['https://gebamotors.com.uy/shop/'],
    preferredMethod: 'playwright-fallback',
    preserveOutOfStock: true,
    productUrlPatterns: [/\/producto\/[^/?#]+\/?$/i],
    categoryUrlPatterns: [
      /\/shop\/?$/i,
      /\/product-category\//i,
      /\/categoria\//i,
      /\/page\/\d+\/?$/i,
    ],
    excludeUrlPatterns: [
      /\/cart/i,
      /\/carrito/i,
      /\/checkout/i,
      /\/mi-cuenta/i,
      /\/contacto/i,
      /\/feed/i,
      /\/wp-admin/i,
      /\/wp-json/i,
    ],
    positiveAvailabilityTexts: [
      'agregar al carrito',
      'añadir al carrito',
      'comprar',
      'disponible',
    ],
    negativeAvailabilityTexts: [
      'agotado',
      'sin stock',
      'out of stock',
      'no disponible',
    ],
    detailSelectors: {
      title: [
        '.product_title.entry-title',
        'h1.product_title',
        'h1.entry-title',
      ],
      price: [
        '.summary .price .woocommerce-Price-amount',
        '.summary .price',
        '.price',
      ],
      description: [
        '.woocommerce-product-details__short-description',
        '#tab-description',
        '.woocommerce-Tabs-panel--description',
      ],
      image: [
        '.woocommerce-product-gallery__image img',
        'meta[property="og:image"]',
      ],
    },
  },
  {
    id: 'multishop',
    hostnames: ['multishop.com.uy', 'www.multishop.com.uy'],
    seedUrls: ['https://www.multishop.com.uy/'],
    preferredMethod: 'http',
    preserveOutOfStock: true,
    productUrlPatterns: [/\/products\/[^/?#]+\/?$/i],
    categoryUrlPatterns: [/\/collections\//i],
    excludeUrlPatterns: [/\/cart/i, /\/account/i, /\/blogs/i, /\/pages/i],
    positiveAvailabilityTexts: ['en stock', 'agregar al carrito', 'añadir al carrito'],
    negativeAvailabilityTexts: ['agotado', 'sin stock', 'no disponible'],
  },
  {
    id: 'leoradiadores',
    hostnames: ['leoradiadores.com.uy', 'www.leoradiadores.com.uy'],
    seedUrls: ['https://www.leoradiadores.com.uy/collections/all'],
    preferredMethod: 'http',
    preserveOutOfStock: true,
    productUrlPatterns: [/\/products\/[^/?#]+\/?$/i],
    categoryUrlPatterns: [/\/collections\//i],
    excludeUrlPatterns: [/\/cart/i, /\/account/i, /\/blogs/i, /\/pages/i],
    positiveAvailabilityTexts: ['en stock', 'agregar al carrito', 'añadir al carrito'],
    negativeAvailabilityTexts: ['agotado', 'sin stock', 'no disponible'],
  },
  {
    id: 'diegoradiadores',
    hostnames: ['diegoradiadores.com.uy', 'www.diegoradiadores.com.uy'],
    seedUrls: ['https://diegoradiadores.com.uy/tienda/'],
    preferredMethod: 'http',
    preserveOutOfStock: true,
    productUrlPatterns: [/\/producto\/[^/?#]+\/?$/i],
    categoryUrlPatterns: [/\/(?:tienda|categoria-producto|product-category)(?:\/|\?|$)/i, /\/tienda\/page\/\d+\/?$/i],
    excludeUrlPatterns: [/\/cart/i, /\/carrito/i, /\/checkout/i, /\/mi-cuenta/i, /\/my-account/i, /\/contacto/i, /\/blog/i, /[?&]add-to-cart=/i],
    positiveAvailabilityTexts: ['comprar', 'agregar al carrito', 'añadir al carrito', 'en stock', 'disponible'],
    negativeAvailabilityTexts: ['agotado', 'sin stock', 'out of stock', 'no disponible'],
    detailSelectors: {
      title: ['h1.product_title', 'h1', '[class*="product-title"]'],
      price: ['.price', '.woocommerce-Price-amount', '[class*="precio"]'],
      description: ['.woocommerce-product-details__short-description', '#tab-description', '[class*="description"]'],
      sku: ['.sku', '[class*="sku"]', '[class*="codigo"]'],
      image: [
        'img.wp-post-image',
        'img[data-large_image]',
        '.woocommerce-product-gallery img',
        'figure img',
        'main img',
        'meta[property="og:image"]',
      ],
    },
  },
  {
    id: 'cymaco',
    hostnames: ['cymaco.com.uy', 'www.cymaco.com.uy'],
    seedUrls: ['https://cymaco.com.uy/catalogo'],
    preferredMethod: 'http',
    preserveOutOfStock: true,
    productUrlPatterns: [/\/catalogo\/[^/?#]+_[^/?#]+$/i],
    categoryUrlPatterns: [/\/catalogo(?:\/|\?|$)/i],
    excludeUrlPatterns: [/\/mi-cuenta/i, /\/send/i, /\/blog/i, /\/tiendas/i],
    positiveAvailabilityTexts: ['comprar', 'disponible'],
    negativeAvailabilityTexts: ['agotado', 'sin stock', 'no disponible'],
  },
  {
    id: 'familcar',
    hostnames: ['familcar.com', 'www.familcar.com'],
    seedUrls: ['https://www.familcar.com/'],
    preferredMethod: 'http',
    preserveOutOfStock: true,
    productUrlPatterns: [/\/catalogo\/[^/?#]+_[^/?#]+$/i],
    categoryUrlPatterns: [/\/catalogo(?:\/|\?|$)/i, /^https?:\/\/(?:www\.)?familcar\.com\/[a-z0-9-]+\/?(?:\?.*)?$/i],
    excludeUrlPatterns: [/\/mi-cuenta/i, /\/send/i, /\/contacto/i, /\/trabaja/i],
    positiveAvailabilityTexts: ['comprar', 'disponible'],
    negativeAvailabilityTexts: ['agotado', 'sin stock', 'no disponible'],
  },
  {
    id: 'larrique',
    hostnames: ['larrique.com.uy', 'www.larrique.com.uy'],
    seedUrls: ['https://larrique.com.uy/repuestos-autopartes/1'],
    preferredMethod: 'http',
    preserveOutOfStock: true,
    productUrlPatterns: [/\/p\/[^/?#]+\/\d+\/\d+\/?$/i],
    categoryUrlPatterns: [/\/search-by\/\d+/i, /\/repuestos-autopartes/i],
    excludeUrlPatterns: [/\/cart/i, /\/carrito/i, /\/users/i, /\/sale/i],
    positiveAvailabilityTexts: ['comprar', 'agregar al carrito'],
    negativeAvailabilityTexts: ['agotado', 'sin stock', 'no disponible'],
  },
  {
    id: 'yaguaron',
    hostnames: ['yaguaron.com.uy', 'www.yaguaron.com.uy'],
    seedUrls: ['https://www.yaguaron.com.uy/'],
    preferredMethod: 'http',
    preserveOutOfStock: true,
    productUrlPatterns: [/\/catalogo\/[^/?#]+_\d+_\d+\/?$/i],
    categoryUrlPatterns: [/^https?:\/\/(?:www\.)?yaguaron\.com\.uy\/(?!catalogo\/[^/?#]+_\d+_\d+\/?$)[a-z0-9-]+(?:\/[a-z0-9-]+){0,2}\/?(?:\?.*)?$/i],
    excludeUrlPatterns: [/\/cart/i, /\/carrito/i, /\/checkout/i, /\/mi-cuenta/i, /\/contacto/i, /\/blog/i],
    positiveAvailabilityTexts: ['comprar', 'disponible'],
    negativeAvailabilityTexts: ['agotado', 'sin stock', 'out of stock', 'no disponible'],
    detailSelectors: {
      title: ['.columnaDerecha .hdr h1.tit', '.columnaDerecha h1.tit', 'h1.tit', 'h1'],
      price: ['.columnaDerecha .precios .precio.venta', '.preciosWrapper .precio', '.precio .monto'],
      description: ['.tabs.blkDetalle .text', '.blkDetalle .text', '.columnaDerecha .desc', '[itemprop="description"]', 'meta[name="description"]'],
      brand: ['.logoMarca img[alt]', '[itemprop="brand"]'],
      sku: ['.columnaDerecha .cod', '.cod', '[itemprop="sku"]'],
      image: ['[itemprop="image"]', '.columnaIzquierda img', '.columnaIzquierda picture img', 'meta[property="og:image"]'],
    },
  },
  {
    id: 'repuestosavenida',
    hostnames: ['repuestosavenida.com.uy', 'www.repuestosavenida.com.uy'],
    seedUrls: ['https://repuestosavenida.com.uy/tienda/'],
    preferredMethod: 'http',
    preserveOutOfStock: true,
    productUrlPatterns: [/\/producto\/[^/?#]+\/?$/i],
    categoryUrlPatterns: [/\/(?:tienda|categoria-de-productos)(?:\/|\?|$)/i],
    excludeUrlPatterns: [/\/cart/i, /\/carrito/i, /\/checkout/i, /\/finalizar-compra/i, /\/mi-cuenta/i, /\/contacto/i, /\/blog/i],
    positiveAvailabilityTexts: ['comprar', 'agregar al carrito', 'añadir al carrito', 'en stock', 'disponible'],
    negativeAvailabilityTexts: ['agotado', 'sin stock', 'out of stock', 'no disponible'],
    detailSelectors: {
      title: ['h1.storefront-product-title', 'h1', '[class*="product-title"]'],
      price: [
        '.storefront-product-price[data-role="price"]',
        '.storefront-product-price',
        '.price',
        '.woocommerce-Price-amount',
        '[class*="precio"]',
      ],
      description: [
        '[data-role="description"]',
        '.storefront-product-description',
        '.woocommerce-product-details__short-description',
        '#tab-description',
        '[class*="description"]',
      ],
      sku: ['[data-role="sku"]', '.storefront-product-sku', '.sku', '[class*="codigo"]'],
      image: [
        '.storefront-product-stage img[data-role="main-image"]',
        '.storefront-product-image[data-role="main-image"]',
        'main img',
        'meta[property="og:image"]',
      ],
    },
  },
  {
    id: 'italur',
    hostnames: ['italur.com', 'www.italur.com'],
    seedUrls: ['https://www.italur.com/tienda/'],
    preferredMethod: 'http',
    preserveOutOfStock: true,
    productUrlPatterns: [/\/producto\/[^/?#]+\/?$/i],
    categoryUrlPatterns: [/\/tienda(?:\/page\/\d+)?\/?$/i, /\/categoria-producto(?:\/[^/?#]+)*\/?$/i, /\/product-category(?:\/[^/?#]+)*(?:\/page\/\d+)?\/?$/i],
    excludeUrlPatterns: [/\/cart/i, /\/carrito/i, /\/checkout/i, /\/finalizar-compra/i, /\/mi-cuenta/i, /\/contacto/i, /\/blog/i, /[?&]add-to-cart=/i, /[?&]s=/i],
    positiveAvailabilityTexts: ['comprar', 'agregar al carrito', 'añadir al carrito', 'en stock', 'disponible'],
    negativeAvailabilityTexts: ['agotado', 'sin stock', 'out of stock', 'no disponible'],
    detailSelectors: {
      title: ['h1.product_title', 'h1', '[class*="product-title"]'],
      price: ['.price', '.woocommerce-Price-amount', '[class*="precio"]'],
      description: ['.woocommerce-product-details__short-description', '#tab-description', '[class*="description"]'],
      sku: ['.sku', '[class*="sku"]', '[class*="codigo"]'],
      image: ['.woocommerce-product-gallery img', 'figure img', 'main img', 'meta[property="og:image"]'],
    },
  },
  {
    id: 'mirvic',
    hostnames: ['mirvic.com.uy', 'www.mirvic.com.uy'],
    seedUrls: ['https://mirvic.com.uy/'],
    preferredMethod: 'playwright-fallback',
    preserveOutOfStock: true,
    productUrlPatterns: [/\/producto\//i, /\/product\//i, /\/articulo\//i],
    categoryUrlPatterns: [/\/productos?(?:\/|\?|$)/i, /\/product-category\//i, /\/categoria\//i, /\/page\/\d+/i, /[?&](?:page|paged)=\d+/i],
    excludeUrlPatterns: [/\/cart/i, /\/carrito/i, /\/checkout/i, /\/mi-cuenta/i, /\/contacto/i, /\/blog/i],
    positiveAvailabilityTexts: ['comprar', 'agregar al carrito', 'añadir al carrito', 'en stock', 'disponible'],
    negativeAvailabilityTexts: ['agotado', 'sin stock', 'out of stock', 'no disponible'],
    detailSelectors: {
      title: ['h1.product_title', 'h1', '[class*="product-title"]'],
      price: ['.price', '.woocommerce-Price-amount', '[class*="precio"]'],
      description: ['.woocommerce-product-details__short-description', '#tab-description', '[class*="description"]'],
      sku: ['.sku', '[class*="sku"]', '[class*="codigo"]'],
      image: ['.woocommerce-product-gallery img', 'figure img', 'main img', 'meta[property="og:image"]'],
    },
  },
];

export function findDomainRule(url: string): DomainRule | undefined {
  try {
    const hostname = normalizeHostname(new URL(url).hostname);
    return DOMAIN_RULES.find((rule) => rule.hostnames.map((value) => normalizeHostname(value)).includes(hostname));
  } catch {
    return undefined;
  }
}

export function getAllowedHostnames(): string[] {
  return Array.from(
    new Set(
      DOMAIN_RULES.flatMap((rule) => rule.hostnames.map((hostname) => normalizeHostname(hostname))),
    ),
  );
}

export function isAdmittedHouseUrl(url: string): boolean {
  try {
    const hostname = normalizeHostname(new URL(url).hostname);
    return getAllowedHostnames().includes(hostname);
  } catch {
    return false;
  }
}

export function getSeedUrls(url: string, rule?: DomainRule): string[] {
  const seeds = new Set<string>([url]);
  rule?.seedUrls?.forEach((seed) => seeds.add(seed));
  return Array.from(seeds);
}

export const ADMITTED_HOUSES: AdmittedHouse[] = DOMAIN_RULES.map((rule) => ({
  id: rule.id,
  label: formatHouseLabel(rule.id),
  canonicalHostname: normalizeHostname(rule.hostnames[0] ?? rule.id),
  hostnames: rule.hostnames.map((hostname) => normalizeHostname(hostname)),
}));

function normalizeHostname(value: string): string {
  return value.trim().toLowerCase().replace(/^www\./, '');
}

function formatHouseLabel(id: string): string {
  const explicitLabels: Record<string, string> = {
    multishop: 'Multishop',
    leoradiadores: 'Leo Radiadores',
    diegoradiadores: 'Diego Radiadores',
    cymaco: 'Cymaco',
    familcar: 'Familcar',
    larrique: 'Larrique',
    yaguaron: 'Yaguarón',
    repuestosavenida: 'Repuestos Avenida',
    italur: 'Italur',
    mirvic: 'Mirvic',
  };

  const explicit = explicitLabels[id];
  if (explicit) {
    return explicit;
  }

  return id
    .split(/[-_]/g)
    .filter(Boolean)
    .map((part) => part.slice(0, 1).toUpperCase() + part.slice(1))
    .join(' ');
}
