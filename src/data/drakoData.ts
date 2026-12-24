import { publicAssetUrl } from '../config/portfolio';

export const DRAKO_HERO_PORTRAIT_URL = publicAssetUrl(
  'assets/aistudio/a157d683-fd1f-4aff-ba58-a5f50b1277f3_1fadc6c0.png',
);

export const DRAKO_ABOUT_SPRITE_URL = publicAssetUrl('assets/aistudio/about_corner_props.webp');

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
    title: 'Thumbnail Design',
    description:
      'High-CTR YouTube thumbnails crafted with bold typography, expressive framing, and strong color contrast built to earn clicks.',
  },
  {
    number: '02',
    title: 'Social Media Design',
    description:
      'Scroll-stopping campaign posts, product ads, and festive creatives tailored for brands, creators, and local businesses.',
  },
  {
    number: '03',
    title: 'Branding & Identity',
    description:
      'Cohesive visual identities — from logos and color systems to campaign key art — that make every brand feel memorable.',
  },
  {
    number: '04',
    title: 'Typography & Layout',
    description:
      'Balanced poster compositions, packaging visuals, and editorial layouts shaped for instant readability and visual impact.',
  },
];

export interface DrakoDesignAsset {
  src: string;
  title: string;
  subtitle: string;
  context?: string;
  role?: string;
  tools?: readonly string[];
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
        src: publicAssetUrl('assets/aistudio/Lavender_perfume_33ff4750.jpg'),
        title: 'Luxury Lavender Perfume',
        subtitle: '3D Botanical Fragrance Campaign',
        context: 'Concept Key Visual',
        role: 'Art Direction & Compositing',
        tools: ['Adobe Photoshop', 'Adobe Lightroom'],
      },
      {
        src: publicAssetUrl('assets/aistudio/Headphone_design_2e5611a0.jpg'),
        title: 'Premium Wireless Studio',
        subtitle: 'Hardware Feature Poster',
        context: 'Product Ad Study',
        role: 'Poster & Lighting Design',
        tools: ['Adobe Photoshop', 'Adobe Illustrator'],
      },
      {
        src: publicAssetUrl('assets/aistudio/headphone_9f86841e.jpg'),
        title: 'AirPods Max Spatial Audio',
        subtitle: 'Minimalist Product Breakdown',
        context: 'Editorial Spec Study',
        role: 'Typography & Layout',
        tools: ['Adobe Photoshop', 'Figma'],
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
        src: publicAssetUrl('assets/aistudio/e_sewa_7f905c5a.jpg'),
        title: 'eSewa — Connecting Every Nepal',
        subtitle: 'Digital Wallet Brand Campaign',
        context: 'Campaign Spec Study',
        role: 'Social Campaign Design',
        tools: ['Adobe Photoshop', 'Adobe Illustrator'],
      },
      {
        src: publicAssetUrl('assets/aistudio/khalti_df9960da.jpg'),
        title: 'Khalti Cable Smart Pay',
        subtitle: 'App Payment Launch Visual',
        context: 'Campaign Spec Study',
        role: 'Social Post & Visual Direction',
        tools: ['Adobe Photoshop', 'Canva'],
      },
      {
        src: publicAssetUrl('assets/aistudio/Brand_up_031e192f.jpg'),
        title: 'BrandUP Loyalty Studio',
        subtitle: 'B2B Social Infographic',
        context: 'Marketing Visual',
        role: 'Information & Layout Design',
        tools: ['Adobe Illustrator', 'Canva'],
      },
      {
        src: publicAssetUrl('assets/aistudio/E-planet_edu_ganesh_chaturthi_post_7dd3f5fe.jpg'),
        title: 'e-Planet Ganesh Chaturthi',
        subtitle: 'Festive Education Social Post',
        context: 'Festive Social Creative',
        role: 'Graphic & Typography Design',
        tools: ['Adobe Photoshop', 'Adobe Lightroom'],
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
        src: publicAssetUrl('assets/aistudio/Foodmandu_127860ac.jpg'),
        title: 'Foodmandu Fast Delivery',
        subtitle: 'Brand Mobility Ad Creative',
        context: 'Food Tech Ad Study',
        role: 'Key Visual & Manipulation',
        tools: ['Adobe Photoshop', 'Adobe Lightroom'],
      },
      {
        src: publicAssetUrl('assets/aistudio/METHI_7bf10c6c.jpg'),
        title: 'Simply Roasted Methi Crisps',
        subtitle: 'FMCG Packaging & Ad Poster',
        context: 'Packaging Concept',
        role: 'Packaging & Ad Design',
        tools: ['Adobe Photoshop', 'Adobe Illustrator'],
      },
      {
        src: publicAssetUrl('assets/aistudio/FOOD_DESIGN_12b79127.jpg'),
        title: 'Eat Any Time — Hot Fresh Best',
        subtitle: 'Restaurant Social Menu Ad',
        context: 'Hospitality Creative',
        role: 'Menu & Social Post Design',
        tools: ['Adobe Photoshop', 'Canva'],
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
        src: publicAssetUrl('assets/aistudio/GURASS_Retro_10bdab32.png'),
        title: 'Gurass Retro Vinyl Edition',
        subtitle: 'Botanical Editorial Poster',
        context: 'Print & Identity Series',
        role: 'Poster & Color Grading',
        tools: ['Adobe Photoshop', 'Adobe Illustrator'],
      },
      {
        src: publicAssetUrl('assets/aistudio/Patan_Durnar_Square_cb87679a.jpg'),
        title: 'Patan Durbar Square',
        subtitle: 'UNESCO Heritage Typography',
        context: 'Cultural Heritage Print',
        role: 'Editorial Typography',
        tools: ['Adobe Illustrator', 'Adobe Lightroom'],
      },
      {
        src: publicAssetUrl('assets/aistudio/podcast_117173cf.jpg'),
        title: 'Studio Sudeep Talk Show',
        subtitle: 'Podcast Key Art & Identity',
        context: 'Creator Show Branding',
        role: 'Key Art & Visual Identity',
        tools: ['Adobe Photoshop', 'CapCut'],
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
        src: publicAssetUrl('assets/aistudio/food_hunt_f4970711.jpg'),
        title: 'Nakhipot Food Hunt',
        subtitle: 'High-CTR Street Food Episode',
        context: 'Gurung Eating Channel',
        role: 'Thumbnail Designer',
        tools: ['Adobe Photoshop', 'Adobe Lightroom'],
      },
      {
        src: publicAssetUrl('assets/aistudio/Boudha_food_hunt_bc8b03ae.jpg'),
        title: 'Boudha Food Hunt',
        subtitle: 'Culinary Travel Episode',
        context: 'Gurung Eating Channel',
        role: 'Thumbnail Designer',
        tools: ['Adobe Photoshop', 'Adobe Lightroom'],
      },
      {
        src: publicAssetUrl('assets/aistudio/pokhara_series_2_a6cae8af.jpg'),
        title: 'Chicken Diamond — Pokhara Series',
        subtitle: 'Himali Foodie Collaboration',
        context: 'Creator Collaboration',
        role: 'Thumbnail Designer',
        tools: ['Adobe Photoshop', 'Canva'],
      },
      {
        src: publicAssetUrl('assets/aistudio/pokhara_meat_hunt_e3a29a45.jpg'),
        title: 'Pokhara Meat Hunt',
        subtitle: 'Regional Feast Thumbnail',
        context: 'Gurung Eating Channel',
        role: 'Thumbnail Designer',
        tools: ['Adobe Photoshop', 'Adobe Lightroom'],
      },
      {
        src: publicAssetUrl('assets/aistudio/current_point_5_72916194.jpg'),
        title: 'Current Point 100+ Dishes',
        subtitle: 'Brand Collaboration Episode',
        context: 'Gurung Eating Channel',
        role: 'Thumbnail Designer',
        tools: ['Adobe Photoshop', 'Adobe Lightroom'],
      },
    ],
  },
];

