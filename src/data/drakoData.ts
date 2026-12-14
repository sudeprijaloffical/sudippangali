export const DRAKO_HERO_PORTRAIT_URL =
  `${import.meta.env.BASE_URL}assets/aistudio/a157d683-fd1f-4aff-ba58-a5f50b1277f3_1fadc6c0.png`;

export const DRAKO_ABOUT_SPRITE_URL =
  'https://images.higgs.ai/?default=1&output=webp&w=1280&q=85&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261202_120353_fd1cf6c1-1f88-4808-8064-2dc8c83929f0.png';

export interface DrakoCornerProp {
  id: string;
  label: string;
  boxWidth: number;
  boxHeight: number;
  boxX: number;
  boxY: number;
  positionClass: string;
  delay: number;
  offsetX: number;
}

export const DRAKO_CORNER_PROPS: DrakoCornerProp[] = [
  {
    id: 'egg',
    label: 'Crimson dragon egg',
    boxWidth: 660,
    boxHeight: 844,
    boxX: 192,
    boxY: 108,
    positionClass: 'top-[4%] left-[2%] w-[124px]',
    delay: 0.1,
    offsetX: -80,
  },
  {
    id: 'scale',
    label: 'Obsidian dragon scale',
    boxWidth: 592,
    boxHeight: 760,
    boxX: 232,
    boxY: 1176,
    positionClass: 'bottom-[8%] left-[7%] w-[108px]',
    delay: 0.25,
    offsetX: -80,
  },
  {
    id: 'flame',
    label: 'Glossy red flame',
    boxWidth: 692,
    boxHeight: 860,
    boxX: 1180,
    boxY: 96,
    positionClass: 'top-[4%] right-[2%] w-[124px]',
    delay: 0.15,
    offsetX: 80,
  },
  {
    id: 'arrow',
    label: 'Crimson pointer arrow',
    boxWidth: 616,
    boxHeight: 800,
    boxX: 1224,
    boxY: 1148,
    positionClass: 'bottom-[8%] right-[7%] w-[132px]',
    delay: 0.3,
    offsetX: 80,
  },
];

export interface DrakoServiceItem {
  number: string;
  title: string;
  description: string;
}

export const DRAKO_SERVICES: DrakoServiceItem[] = [
  {
    number: '01',
    title: 'Rendering',
    description:
      'High-quality, photorealistic renders that showcase designs with custom lighting, textures, and materials to bring concepts to life.',
  },
  {
    number: '02',
    title: 'Motion Design',
    description:
      'Dynamic animations and motion graphics that add energy and storytelling to brands, products, and digital experiences.',
  },
  {
    number: '03',
    title: 'Branding',
    description:
      'Crafting cohesive visual identities -- from logos to full brand systems -- that communicate a clear and memorable presence.',
  },
  {
    number: '04',
    title: 'Web Design',
    description:
      'Designing clean, modern, and conversion-focused websites with attention to layout, typography, and user experience.',
  },
];

export interface DrakoDesignAsset {
  src: string;
  title: string;
  subtitle: string;
}

export type DrakoProjectLayout = 'posters-3' | 'posters-4' | 'thumbnails-5';

export interface DrakoProjectItem {
  number: string;
  category: string;
  title: string;
  layout: DrakoProjectLayout;
  designs: DrakoDesignAsset[];
}

export const DRAKO_PROJECTS: DrakoProjectItem[] = [
  {
    number: '01',
    category: 'Product & Audio',
    title: 'Product Key Visuals',
    layout: 'posters-3',
    designs: [
      {
        src: `${import.meta.env.BASE_URL}assets/aistudio/Lavender_perfume_33ff4750.jpg`,
        title: 'Luxury Lavender Perfume',
        subtitle: '3D Botanical Fragrance Campaign',
      },
      {
        src: `${import.meta.env.BASE_URL}assets/aistudio/Headphone_design_2e5611a0.jpg`,
        title: 'Premium Wireless Studio',
        subtitle: 'Hardware Feature Poster',
      },
      {
        src: `${import.meta.env.BASE_URL}assets/aistudio/headphone_9f86841e.jpg`,
        title: 'AirPods Max Spatial Audio',
        subtitle: 'Minimalist Product Breakdown',
      },
    ],
  },
  {
    number: '02',
    category: 'Fintech & Brands',
    title: 'Commercial Campaigns',
    layout: 'posters-4',
    designs: [
      {
        src: `${import.meta.env.BASE_URL}assets/aistudio/e_sewa_7f905c5a.jpg`,
        title: 'eSewa — Connecting Every Nepal',
        subtitle: 'Digital Wallet Brand Campaign',
      },
      {
        src: `${import.meta.env.BASE_URL}assets/aistudio/khalti_df9960da.jpg`,
        title: 'Khalti Cable Smart Pay',
        subtitle: 'App Payment Launch Visual',
      },
      {
        src: `${import.meta.env.BASE_URL}assets/aistudio/Brand_up_031e192f.jpg`,
        title: 'BrandUP Loyalty Studio',
        subtitle: 'B2B Social Infographic',
      },
      {
        src: `${import.meta.env.BASE_URL}assets/aistudio/E-planet_edu_ganesh_chaturthi_post_7dd3f5fe.jpg`,
        title: 'e-Planet Ganesh Chaturthi',
        subtitle: 'Festive Education Social Post',
      },
    ],
  },
  {
    number: '03',
    category: 'Culinary & FMCG',
    title: 'Food & Packaging',
    layout: 'posters-3',
    designs: [
      {
        src: `${import.meta.env.BASE_URL}assets/aistudio/Foodmandu_127860ac.jpg`,
        title: 'Foodmandu Fast Delivery',
        subtitle: 'Brand Mobility Ad Creative',
      },
      {
        src: `${import.meta.env.BASE_URL}assets/aistudio/METHI_7bf10c6c.jpg`,
        title: 'Simply Roasted Methi Crisps',
        subtitle: 'FMCG Packaging & Ad Poster',
      },
      {
        src: `${import.meta.env.BASE_URL}assets/aistudio/FOOD_DESIGN_12b79127.jpg`,
        title: 'Eat Any Time — Hot Fresh Best',
        subtitle: 'Restaurant Social Menu Ad',
      },
    ],
  },
  {
    number: '04',
    category: 'Editorial & Print',
    title: 'Culture & Identity',
    layout: 'posters-3',
    designs: [
      {
        src: `${import.meta.env.BASE_URL}assets/aistudio/GURASS_Retro_10bdab32.png`,
        title: 'Gurass Retro Vinyl Edition',
        subtitle: 'Botanical Editorial Poster',
      },
      {
        src: `${import.meta.env.BASE_URL}assets/aistudio/Patan_Durnar_Square_cb87679a.jpg`,
        title: 'Patan Durbar Square',
        subtitle: 'UNESCO Heritage Typography',
      },
      {
        src: `${import.meta.env.BASE_URL}assets/aistudio/podcast_117173cf.jpg`,
        title: 'Studio Sudeep Talk Show',
        subtitle: 'Podcast Key Art & Identity',
      },
    ],
  },
  {
    number: '05',
    category: 'Creator Media',
    title: 'YouTube Thumbnails',
    layout: 'thumbnails-5',
    designs: [
      {
        src: `${import.meta.env.BASE_URL}assets/aistudio/food_hunt_f4970711.jpg`,
        title: 'Nakhipot Food Hunt',
        subtitle: 'High-CTR Street Food Episode',
      },
      {
        src: `${import.meta.env.BASE_URL}assets/aistudio/Boudha_food_hunt_bc8b03ae.jpg`,
        title: 'Boudha Food Hunt',
        subtitle: 'Culinary Travel Episode',
      },
      {
        src: `${import.meta.env.BASE_URL}assets/aistudio/pokhara_series_2_a6cae8af.jpg`,
        title: 'Chicken Diamond — Pokhara Series',
        subtitle: 'Himali Foodie Collaboration',
      },
      {
        src: `${import.meta.env.BASE_URL}assets/aistudio/pokhara_meat_hunt_e3a29a45.jpg`,
        title: 'Pokhara Meat Hunt',
        subtitle: 'Regional Feast Thumbnail',
      },
      {
        src: `${import.meta.env.BASE_URL}assets/aistudio/current_point_5_72916194.jpg`,
        title: 'Current Point 100+ Dishes',
        subtitle: 'Brand Collaboration Episode',
      },
    ],
  },
];

