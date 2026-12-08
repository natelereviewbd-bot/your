import { Category, Product, SiteSettings } from '../types';

export const DEFAULT_SETTINGS: SiteSettings = {
  shopName: 'Shop',
  tagline: 'এ-পাচ্ছেন আপনার জীবনের সব প্রয়োজনীয় পণ্য!',
  phone: '01307337203',
  email: 'shop@gmail.com',
  address: 'সিলেট, গোবিন্দগঞ্জ',
  bkashNumber: '01307337203',
  nagadNumber: '01307337203',
  paymentNotice: 'পণ্যের মূল্য অনুযায়ী বিকাশ/নগদে পরিশোধ করুন।',
  ownerName: 'OWNER: NOZRUL AHMED',
  copyrightText: '© 2026 Shop | সর্বস্বত্ব সংরক্ষিত | দ্রুত লোডিং স্পিড',
  aboutText:
    'Shop হলো সিলেট, গোবিন্দগঞ্জের একটি বিশ্বস্ত অনলাইন শপিং প্ল্যাটফর্ম। এখানে আপনি পাচ্ছেন পোশাক ও লাইফস্টাইল, ইলেকট্রনিক্স ও গ্যাজেট, গৃহস্থালি পণ্য, বই ও স্টেশনারি, কসমেটিকস ও বিউটি এবং খেলাধুলার ১০০% অরিজিনাল পণ্য সাশ্রয়ী মূল্যে।',
  heroTitle: 'Shop',
  heroSubtitle: 'এ-পাচ্ছেন আপনার জীবনের সব প্রয়োজনীয় পণ্য!',
  heroCtaText: 'এখনই কিনুন',
  heroImageUrl: '/src/assets/images/hero_shopping_banner_1796728901205.jpg',
  whyTitle: 'কেন Shop থেকে কেনাকাটা করবেন?',
  whyPoints: [
    '100% অরিজিনাল প্রোডাক্টের নিশ্চয়তা',
    'বিশ্বস্ত ও নির্ভরযোগ্য সেবা',
    'সাশ্রয়ী মূল্য',
  ],
  usps: [
    { title: '100% অরিজিনাল পণ্য', iconType: 'shield' },
    { title: 'বিশ্বস্ত সেবা', iconType: 'handshake' },
    { title: 'সাশ্রয়ী মূল্য', iconType: 'tag' },
  ],
  benefits: [
    '১০০% অরিজিনাল প্রোডাক্টের নিশ্চয়তা',
    'বিশ্বস্ত ও নির্ভরযোগ্য সেবা',
    'সাশ্রয়ী মূল্য',
    'দ্রুত ডেলিভারি (সম্ভব হলে)',
    'সহজ অর্ডার পদ্ধতি',
    'যেকোনো প্রয়োজনে আমাদের সাথে যোগাযোগ করুন',
  ],
};

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'clothing', name: 'পোশাক ও লাইফস্টাইল', iconType: 'shirt', orderIndex: 1 },
  { id: 'electronics', name: 'ইলেকট্রনিক্স ও গ্যাজেট', iconType: 'smartphone', orderIndex: 2 },
  { id: 'home', name: 'গৃহস্থালি ও ঘর সাজানোর জিনিস', iconType: 'home', orderIndex: 3 },
  { id: 'books', name: 'বই ও স্টেশনারি', iconType: 'book', orderIndex: 4 },
  { id: 'beauty', name: 'কসমেটিকস ও বিউটি', iconType: 'sparkles', orderIndex: 5 },
  { id: 'sports', name: 'খেলাধুলার সরঞ্জাম', iconType: 'trophy', orderIndex: 6 },
];

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'prod_tshirt',
    title: 'কটন টি-শার্ট',
    price: 350,
    stock: 50,
    categoryId: 'clothing',
    categoryName: 'পোশাক ও লাইফস্টাইল',
    imageUrl: '/src/assets/images/product_cotton_tshirt_1796728899717.jpg',
    description:
      '১০০% আরামদায়ক প্রিমিয়াম কটন ফেব্রিকের টি-শার্ট। প্রতিদিনের ব্যবহার ও গরমের জন্য অত্যন্ত উপযোগী, রঙ পাকা এবং নিখুঁত সেলাই।',
    isPopular: true,
  },
  {
    id: 'prod_smartphone',
    title: 'স্মার্টফোন (128GB)',
    price: 18999,
    stock: 15,
    categoryId: 'electronics',
    categoryName: 'ইলেকট্রনিক্স ও গ্যাজেট',
    imageUrl: '/src/assets/images/product_smartphone_128gb_1796728900261.jpg',
    description:
      '১২৮ জিবি স্টোরেজ ও ৬.৭ ইঞ্চি ফুল এইচডি ডিসপ্লে সহ আধুনিক স্মার্টফোন। ট্রিপল ক্যামেরা সেটআপ এবং দীর্ঘস্থায়ী ৫০০০mAh ব্যাটারি।',
    isPopular: true,
  },
  {
    id: 'prod_bottle',
    title: 'স্টিল ওয়াটার বোতল',
    price: 450,
    stock: 30,
    categoryId: 'home',
    categoryName: 'গৃহস্থালি ও ঘর সাজানোর জিনিস',
    imageUrl: '/src/assets/images/product_steel_water_bottle_1796728898932.jpg',
    description:
      'ফুড-গ্রেড স্টেইনলেস স্টিলের থার্মাল ওয়াটার বোতল। দীর্ঘ সময় পানি ঠান্ডা বা গরম রাখে, লিক-প্রুফ ক্যাপ এবং টেকসই ডিজাইন।',
    isPopular: true,
  },
  {
    id: 'prod_notebook',
    title: 'নোটবুক (200 পেজ)',
    price: 80,
    stock: 100,
    categoryId: 'books',
    categoryName: 'বই ও স্টেশনারি',
    imageUrl: '/src/assets/images/product_notebook_200pg_1796728899715.jpg',
    description:
      'মজবুত হার্ডকভার ও ২০০ পৃষ্ঠার উন্নত মানের অফসেট কাগজের স্পাইরাল নোটবুক। স্কুল, কলেজ, বিশ্ববিদ্যালয় বা অফিসের কাজের জন্য সেরা।',
    isPopular: true,
  },
  {
    id: 'prod_lipstick',
    title: 'লিপস্টিক',
    price: 250,
    stock: 40,
    categoryId: 'beauty',
    categoryName: 'কসমেটিকস ও বিউটি',
    imageUrl: '/src/assets/images/product_lipstick_set_1796728900438.jpg',
    description:
      'দীর্ঘস্থায়ী ম্যাট ফিনিশ ও ভিটামিন-ই সমৃদ্ধ অরিজিনাল লিপস্টিক। ঠোঁটকে রাখে নরম ও আকর্ষণীয়।',
    isPopular: true,
  },
  {
    id: 'prod_football',
    title: 'ফুটবল',
    price: 1200,
    stock: 20,
    categoryId: 'sports',
    categoryName: 'খেলাধুলার সরঞ্জাম',
    imageUrl: '',
    description:
      'অফিসিয়াল সাইজ ৫ স্ট্যান্ডার্ড ম্যাচ ফুটবল। উচ্চমানের পিইউ লেদার ও মজবুত স্টিচিং, ঘাস ও টার্ফ উভয় মাঠেই খেলার উপযোগী।',
    isPopular: true,
  },
];
