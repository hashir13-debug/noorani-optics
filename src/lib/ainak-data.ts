// Exact ainak.pk homepage data — scraped 2026-05-15
// Product images downloaded to /hp-images/ for reliable display

export interface StaticProduct {
  slug: string;
  name: string;
  price: string; // "Rs 13500"
  salePrice?: string;
  localImg: string;
  labels: { text: string; bg: string; color: string }[];
  hasTryOn?: boolean;
}

export interface HomepageSection {
  heading: string;
  subheading: string;
  exploreHref: string;
  exploreLabel: string;
  products: StaticProduct[];
}

export const HOMEPAGE_SECTIONS: HomepageSection[] = [
  {
    heading: "Premium Sunglasses",
    subheading: "Acetate Material | Premium Finishing | Life Long Quality",
    exploreHref: "/sunglasses",
    exploreLabel: "Explore Premium Sunglasses",
    products: [
      {
        slug: "rayban-aviator-black-polarized",
        name: "RAY BAN AVIATOR POLARIZED",
        price: "Rs 13500",
        localImg: "/hp-images/rayban-aviator-black-polarized.webp",
        labels: [
          { text: "New", bg: "rgb(44, 97, 69)", color: "rgb(255, 255, 255)" },
          { text: "Polarized", bg: "rgb(17, 110, 239)", color: "rgb(255, 255, 255)" },
          { text: "Premium", bg: "rgb(255, 239, 0)", color: "rgb(0, 0, 0)" }
        ],
        hasTryOn: true
      },
      {
        slug: "rayban-3447",
        name: "RAY BAN RB3447",
        price: "Rs 6500",
        localImg: "/hp-images/rayban-3447.webp",
        labels: [],
        hasTryOn: true
      },
      {
        slug: "ray-ban-wayfarer",
        name: "RAY BAN WAYFARER",
        price: "Rs 9500",
        localImg: "/hp-images/ray-ban-wayfarer.webp",
        labels: [
          { text: "Hot selling", bg: "rgb(0, 69, 166)", color: "rgb(255, 255, 255)" },
          { text: "Premium", bg: "rgb(255, 239, 0)", color: "rgb(0, 0, 0)" }
        ],
        hasTryOn: true
      },
      {
        slug: "louis-vuitton-z1505e",
        name: "LOUIS VUITTON Z1505E",
        price: "Rs 15000",
        localImg: "/hp-images/louis-vuitton-z1505e.webp",
        labels: [
          { text: "New", bg: "rgb(44, 97, 69)", color: "rgb(255, 255, 255)" },
          { text: "Premium", bg: "rgb(255, 239, 0)", color: "rgb(0, 0, 0)" }
        ],
        hasTryOn: true
      },
      {
        slug: "ray-ban-puffer-wayfarer",
        name: "RAY BAN PUFFER WAYFARER",
        price: "Rs 15000",
        localImg: "/hp-images/ray-ban-puffer-wayfarer.webp",
        labels: [
          { text: "Premium", bg: "rgb(255, 239, 0)", color: "rgb(0, 0, 0)" }
        ],
        hasTryOn: true
      },
      {
        slug: "ray-ban-wayfarer-reverse-rbr0502s",
        name: "RAY BAN WAYFARER REVERSE",
        price: "Rs 14000",
        localImg: "/hp-images/ray-ban-wayfarer-reverse-rbr0502s.webp",
        labels: [
          { text: "Premium", bg: "rgb(255, 239, 0)", color: "rgb(0, 0, 0)" }
        ],
        hasTryOn: true
      },
      {
        slug: "cartier-ct0532s",
        name: "CARTIER CT0532S",
        price: "Rs 15000",
        localImg: "/hp-images/cartier-ct0532s.webp",
        labels: [
          { text: "New", bg: "rgb(44, 97, 69)", color: "rgb(255, 255, 255)" },
          { text: "Premium", bg: "rgb(255, 239, 0)", color: "rgb(0, 0, 0)" }
        ],
        hasTryOn: true
      },
      {
        slug: "prada-pr-b17s",
        name: "PRADA PR B17S",
        price: "Rs 14000",
        localImg: "/hp-images/prada-pr-b17s.webp",
        labels: [
          { text: "New", bg: "rgb(44, 97, 69)", color: "rgb(255, 255, 255)" },
          { text: "Premium", bg: "rgb(255, 239, 0)", color: "rgb(0, 0, 0)" }
        ],
        hasTryOn: true
      }
    ]
  },
  {
    heading: "Online Glasses In Pakistan",
    subheading: "Luxury Designs | Finest Quality Material | 6 Months Warranty",
    exploreHref: "/eyeglasses",
    exploreLabel: "Explore Eyeglasses",
    products: [
      {
        slug: "fame-3234",
        name: "FAME 3234",
        price: "Rs 2200",
        localImg: "/hp-images/fame-3234.webp",
        labels: [],
        hasTryOn: true
      },
      {
        slug: "balenciaga-bb0325o",
        name: "BALENCIAGA BB0325O",
        price: "Rs 9000",
        localImg: "/hp-images/balenciaga-bb0325o.webp",
        labels: [
          { text: "New", bg: "rgb(44, 97, 69)", color: "rgb(255, 255, 255)" },
          { text: "Premium", bg: "rgb(255, 239, 0)", color: "rgb(0, 0, 0)" }
        ],
        hasTryOn: true
      },
      {
        slug: "gucci-gg18650-grey",
        name: "GUCCI GG18650",
        price: "Rs 9000",
        localImg: "/hp-images/gucci-gg18650-grey.webp",
        labels: [
          { text: "New", bg: "rgb(44, 97, 69)", color: "rgb(255, 255, 255)" },
          { text: "Premium", bg: "rgb(255, 239, 0)", color: "rgb(0, 0, 0)" }
        ],
        hasTryOn: true
      },
      {
        slug: "nike-0232",
        name: "NIKE 0232",
        price: "Rs 7000",
        localImg: "/hp-images/nike-0232.webp",
        labels: [
          { text: "New", bg: "rgb(44, 97, 69)", color: "rgb(255, 255, 255)" },
          { text: "Premium", bg: "rgb(255, 239, 0)", color: "rgb(0, 0, 0)" }
        ],
        hasTryOn: true
      },
      {
        slug: "oliver-peoples-5474",
        name: "OLIVER PEOPLES 5474",
        price: "Rs 9000",
        localImg: "/hp-images/oliver-peoples-5474.webp",
        labels: [
          { text: "Premium", bg: "rgb(255, 239, 0)", color: "rgb(0, 0, 0)" }
        ],
        hasTryOn: true
      },
      {
        slug: "david-beckham-db1002-attachment-tortoise",
        name: "DAVID BECKHAM DB1002 ATTACHMENT",
        price: "Rs 11000",
        localImg: "/hp-images/david-beckham-db1002-attachment-tortoise.webp",
        labels: [
          { text: "Polarized", bg: "rgb(17, 110, 239)", color: "rgb(255, 255, 255)" },
          { text: "Premium", bg: "rgb(255, 239, 0)", color: "rgb(0, 0, 0)" }
        ],
        hasTryOn: true
      },
      {
        slug: "david-beckham-db1003-attachment",
        name: "DAVID BECKHAM DB1003 ATTACHMENT",
        price: "Rs 12000",
        localImg: "/hp-images/david-beckham-db1003-attachment.webp",
        labels: [
          { text: "Polarized", bg: "rgb(17, 110, 239)", color: "rgb(255, 255, 255)" },
          { text: "Premium", bg: "rgb(255, 239, 0)", color: "rgb(0, 0, 0)" }
        ],
        hasTryOn: true
      },
      {
        slug: "ray-ban-r921",
        name: "RAY BAN R921",
        price: "Rs 8000",
        localImg: "/hp-images/ray-ban-r921.webp",
        labels: [
          { text: "Premium", bg: "rgb(255, 239, 0)", color: "rgb(0, 0, 0)" }
        ],
        hasTryOn: true
      }
    ]
  },
  {
    heading: "Sunglasses For Men & Women",
    subheading: "UV Protected | Gradient Tinted | Polarized Filters",
    exploreHref: "/sunglasses",
    exploreLabel: "Explore Sunglasses",
    products: [
      {
        slug: "rayban-5367",
        name: "RAY BAN RB5367",
        price: "Rs 4500",
        localImg: "/hp-images/rayban-5367.webp",
        labels: [
          { text: "Hot selling", bg: "rgb(0, 69, 166)", color: "rgb(255, 255, 255)" }
        ],
        hasTryOn: true
      },
      {
        slug: "louis-vuitton-clash-low-square-z1910e",
        name: "LOUIS VUITTON CLASH LOW SQUARE Z1910E",
        price: "Rs 15000",
        localImg: "/hp-images/louis-vuitton-clash-low-square-z1910e.webp",
        labels: [
          { text: "Premium", bg: "rgb(255, 239, 0)", color: "rgb(0, 0, 0)" }
        ],
        hasTryOn: true
      },
      {
        slug: "dolce-gabbana-dg6184",
        name: "DOLCE & GABBANA DG6184",
        price: "Rs 15000",
        localImg: "/hp-images/dolce-gabbana-dg6184.webp",
        labels: [
          { text: "New", bg: "rgb(44, 97, 69)", color: "rgb(255, 255, 255)" },
          { text: "Premium", bg: "rgb(255, 239, 0)", color: "rgb(0, 0, 0)" }
        ],
        hasTryOn: true
      },
      {
        slug: "gucci-gg0001s-tortoise",
        name: "GUCCI GG0001S",
        price: "Rs 15000",
        localImg: "/hp-images/gucci-gg0001s-tortoise.webp",
        labels: [
          { text: "New", bg: "rgb(44, 97, 69)", color: "rgb(255, 255, 255)" },
          { text: "Premium", bg: "rgb(255, 239, 0)", color: "rgb(0, 0, 0)" }
        ],
        hasTryOn: true
      },
      {
        slug: "prada-psa07",
        name: "PRADA PSA07",
        price: "Rs 16500",
        localImg: "/hp-images/prada-psa07.webp",
        labels: [
          { text: "New", bg: "rgb(44, 97, 69)", color: "rgb(255, 255, 255)" },
          { text: "Premium", bg: "rgb(255, 239, 0)", color: "rgb(0, 0, 0)" }
        ],
        hasTryOn: true
      },
      {
        slug: "louis-vuitton-z2889u",
        name: "LOUIS VUITTON Z2889U",
        price: "Rs 16500",
        localImg: "/hp-images/louis-vuitton-z2889u.webp",
        labels: [
          { text: "New", bg: "rgb(44, 97, 69)", color: "rgb(255, 255, 255)" },
          { text: "Premium", bg: "rgb(255, 239, 0)", color: "rgb(0, 0, 0)" }
        ],
        hasTryOn: true
      },
      {
        slug: "ray-ban-aviator-golden",
        name: "RAY BAN AVIATOR",
        price: "Rs 6500",
        localImg: "/hp-images/ray-ban-aviator-golden.webp",
        labels: [],
        hasTryOn: true
      },
      {
        slug: "ray-ban-rb3635-gold",
        name: "RAY BAN RB3635",
        price: "Rs 4500",
        localImg: "/hp-images/ray-ban-rb3635-gold.webp",
        labels: [
          { text: "New", bg: "rgb(44, 97, 69)", color: "rgb(255, 255, 255)" }
        ],
        hasTryOn: true
      }
    ]
  }
];

// Contact lenses section — scraped from ainak.pk
export const CONTACT_LENSES: StaticProduct[] = [
  {
    slug: "hydro",
    name: "HYDRO",
    price: "Rs 3600",
    localImg: "/hp-images/hydro.jpg",
    labels: [],
    hasTryOn: false
  },
  {
    slug: "acuvue-oasys",
    name: "ACUVUE OASYS",
    price: "Rs 11000",
    localImg: "/hp-images/acuvue-oasys.jpg",
    labels: [],
    hasTryOn: false
  },
  {
    slug: "flexcon",
    name: "FLEXCON",
    price: "Rs 7600",
    localImg: "/hp-images/flexcon.webp",
    labels: [],
    hasTryOn: false
  },
  {
    slug: "biomedics-55-2",
    name: "BIOMEDICS 55",
    price: "Rs 3500",
    localImg: "/hp-images/biomedics-55-2.jpg",
    labels: [],
    hasTryOn: false
  },
  {
    slug: "bella-elite-lenses",
    name: "BELLA ELITE LENSES",
    price: "Rs 5200",
    localImg: "/hp-images/bella-elite-lenses.jpg",
    labels: [],
    hasTryOn: false
  },
  {
    slug: "freshlook",
    name: "FRESHLOOK LENSES",
    price: "Rs 7000",
    localImg: "/hp-images/freshlook.jpg",
    labels: [],
    hasTryOn: false
  },
  {
    slug: "avaira-vitality-2",
    name: "AVAIRA VITALITY",
    price: "Rs 4600",
    localImg: "/hp-images/avaira-vitality-2.jpg",
    labels: [],
    hasTryOn: false
  },
  {
    slug: "freshkon-mosaic-2",
    name: "FRESHKON MOSAIC",
    price: "Rs 4500",
    localImg: "/hp-images/freshkon-mosaic-2.jpg",
    labels: [],
    hasTryOn: false
  }
];
