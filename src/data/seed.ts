import {
  AppItem, AppReport, AppReview, AuditLog, Category,
  DeveloperProfile, HomeBanner, NotificationItem, StoreSettings, User,
} from '@/types/domain';

export const INITIAL_SETTINGS: StoreSettings = {
  storeName: 'مَدَار | MADAR',
  tagline: 'متجر التطبيقات العربي الفاخر والأكثر أماناً',
  primaryColor: '#6366f1',
  defaultTheme: 'dark',
  allowPublicRegistration: true,
  allowDeveloperApplications: true,
  requireAppReviewBeforePublish: true,
  maxUploadSizeMb: 500,
  maintenanceMode: false,
  maintenanceMessage: 'نعمل على ترقية خوادم التحميل لتحسين السرعة، سنعود خلال دقائق.',
  pushNotificationsEnabled: true,
};

export const INITIAL_USERS: User[] = [
  {
    id: 'usr-owner-1', name: 'طارق المنصور', username: 'tariq_owner', email: 'owner@madar.app',
    avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Tariq', role: 'OWNER', isBanned: false,
    privacySettings: { showDownloadsPublicly: false, allowPersonalizedRecommendations: true, receiveEmailUpdates: true },
    createdAt: '2025-01-10T09:00:00Z',
  },
  {
    id: 'usr-admin-1', name: 'سارة العلي', username: 'sara_admin', email: 'admin@madar.app',
    avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Sara', role: 'ADMIN', isBanned: false,
    privacySettings: { showDownloadsPublicly: false, allowPersonalizedRecommendations: true, receiveEmailUpdates: true },
    createdAt: '2025-02-14T11:30:00Z',
  },
  {
    id: 'usr-dev-1', name: 'استوديو نبض الرقمي', username: 'nabd_studio', email: 'dev@nabd.io',
    avatarUrl: 'https://api.dicebear.com/9.x/identicon/svg?seed=Nabd', role: 'DEVELOPER', isBanned: false,
    privacySettings: { showDownloadsPublicly: true, allowPersonalizedRecommendations: true, receiveEmailUpdates: true },
    createdAt: '2025-03-01T14:00:00Z',
  },
  {
    id: 'usr-user-1', name: 'أحمد السالم', username: 'ahmed_s', email: 'user@madar.app',
    avatarUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Ahmed', role: 'USER', isBanned: false,
    privacySettings: { showDownloadsPublicly: true, allowPersonalizedRecommendations: true, receiveEmailUpdates: false },
    createdAt: '2025-06-20T18:15:00Z',
  },
];

export const INITIAL_DEVELOPERS: DeveloperProfile[] = [
  {
    id: 'dev-1', userId: 'usr-dev-1', studioName: 'استوديو نبض الرقمي',
    website: 'https://nabd.example.com', supportEmail: 'support@nabd.example.com',
    bio: 'مطورون متخصصون في تطبيقات الذكاء الاصطناعي والإنتاجية باللغة العربية.',
    verified: true, status: 'APPROVED', totalDownloads: 1420500, createdAt: '2025-03-01T14:00:00Z',
  },
  {
    id: 'dev-2', userId: 'usr-dev-pending', studioName: 'أفق للألعاب السحابية',
    website: 'https://ofoqgames.example.com', supportEmail: 'hello@ofoqgames.example.com',
    bio: 'ألعاب ثلاثية الأبعاد وتجارب ترفيهية مصممة للهواتف الذكية.',
    verified: false, status: 'PENDING', totalDownloads: 0, createdAt: '2026-12-15T10:00:00Z',
  },
];

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat-social', slug: 'social', nameAr: 'التواصل الاجتماعي', nameEn: 'Social', iconName: 'MessageCircle', color: '#3b82f6', order: 1, isActive: true },
  { id: 'cat-games', slug: 'games', nameAr: 'الألعاب', nameEn: 'Games', iconName: 'Gamepad2', color: '#ef4444', order: 2, isActive: true },
  { id: 'cat-tools', slug: 'tools', nameAr: 'الأدوات', nameEn: 'Tools', iconName: 'Wrench', color: '#64748b', order: 3, isActive: true },
  { id: 'cat-productivity', slug: 'productivity', nameAr: 'الإنتاجية', nameEn: 'Productivity', iconName: 'CheckSquare', color: '#10b981', order: 4, isActive: true },
  { id: 'cat-education', slug: 'education', nameAr: 'التعليم', nameEn: 'Education', iconName: 'GraduationCap', color: '#f59e0b', order: 5, isActive: true },
  { id: 'cat-entertainment', slug: 'entertainment', nameAr: 'الترفيه', nameEn: 'Entertainment', iconName: 'Tv', color: '#ec4899', order: 6, isActive: true },
  { id: 'cat-design', slug: 'design', nameAr: 'التصميم', nameEn: 'Design', iconName: 'Palette', color: '#8b5cf6', order: 7, isActive: true },
  { id: 'cat-photo', slug: 'photography', nameAr: 'التصوير', nameEn: 'Photography', iconName: 'Camera', color: '#06b6d4', order: 8, isActive: true },
  { id: 'cat-ai', slug: 'ai', nameAr: 'الذكاء الاصطناعي', nameEn: 'AI', iconName: 'Sparkles', color: '#6366f1', order: 9, isActive: true },
  { id: 'cat-music', slug: 'music', nameAr: 'الموسيقى والصوت', nameEn: 'Music & Audio', iconName: 'Music', color: '#f97316', order: 10, isActive: true },
  { id: 'cat-business', slug: 'business', nameAr: 'الأعمال', nameEn: 'Business', iconName: 'Briefcase', color: '#0ea5e9', order: 11, isActive: true },
  { id: 'cat-islamic', slug: 'islamic', nameAr: 'التطبيقات الإسلامية', nameEn: 'Islamic', iconName: 'Moon', color: '#059669', order: 12, isActive: true },
];

export const INITIAL_APPS: AppItem[] = [
  {
    id: 'app-bayan-ai', slug: 'bayan-ai', name: 'بيان AI — المساعد الذكي',
    shortDescription: 'مساعد ذكاء اصطناعي عربي فائق السرعة للكتابة والبرمجة والبحث.',
    fullDescription: 'يقدم تطبيق بيان AI تجربة ذكاء اصطناعي متكاملة تدعم اللغة العربية بدقة استثنائية. يشمل تلخيص المستندات وتوليد الأكواد والبحث الفوري دون إعلانات.',
    iconUrl: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=256&h=256&fit=crop',
    coverUrl: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=1200&h=600&fit=crop',
    screenshots: [
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&fit=crop',
      'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&fit=crop',
    ],
    categoryId: 'cat-ai', developerId: 'dev-1', developerName: 'استوديو نبض الرقمي',
    status: 'PUBLISHED', isFeatured: true, isEditorsChoice: true, isTrending: true,
    isDownloadDisabled: false, sortOrder: 1, ratingAvg: 4.9, ratingCount: 3840, downloadsCount: 890400,
    ageRating: '4+', requirements: ['Android 10.0+', 'مساحة 120 ميجابايت', 'اتصال إنترنت'],
    tags: ['ذكاء اصطناعي', 'إنتاجية', 'كتابة'],
    currentVersion: {
      id: 'ver-bayan-3', appId: 'app-bayan-ai', versionName: '3.4.0', versionCode: 340, format: 'AAB',
      sizeBytes: 48234496, sizeLabel: '46 MB', minOsVersion: 'Android 10+',
      changelog: 'تحسين استجابة النماذج العربية بنسبة 40% وإضافة وضع القراءة الليلي.',
      downloadUrl: '#download-bayan-3.4.0', sha256Checksum: '8f9a12e4b5c6d7a8b9c0d1e2f3a4b5c6',
      releaseDate: '2026-12-18', isCurrent: true,
    },
    versions: [
      {
        id: 'ver-bayan-3', appId: 'app-bayan-ai', versionName: '3.4.0', versionCode: 340, format: 'AAB',
        sizeBytes: 48234496, sizeLabel: '46 MB', minOsVersion: 'Android 10+',
        changelog: 'تحسين استجابة النماذج العربية بنسبة 40% وإضافة وضع القراءة الليلي.',
        downloadUrl: '#download-bayan-3.4.0', sha256Checksum: '8f9a12e4b5c6d7a8b9c0d1e2f3a4b5c6',
        releaseDate: '2026-12-18', isCurrent: true,
      },
      {
        id: 'ver-bayan-2', appId: 'app-bayan-ai', versionName: '3.2.1', versionCode: 321, format: 'APK',
        sizeBytes: 44040192, sizeLabel: '42 MB', minOsVersion: 'Android 9+',
        changelog: 'إصلاحات استقرار ودعم المرفقات الصوتية.',
        downloadUrl: '#download-bayan-3.2.1', sha256Checksum: '1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d',
        releaseDate: '2026-11-02', isCurrent: false,
      },
    ],
    createdAt: '2025-08-15T10:00:00Z', updatedAt: '2026-12-18T12:00:00Z',
  },
  {
    id: 'app-mihrab', slug: 'mihrab-quran', name: 'محراب — القرآن والأذكار',
    shortDescription: 'مصحف تفاعلي بخط واضح وتلاوات نادرة ومواقيت الصلاة بدقة فائقة.',
    fullDescription: 'تطبيق إسلامي شامل بتصميم هادئ خالٍ تماماً من الإعلانات مع تفسير ميسر ومواقيت الصلاة.',
    iconUrl: 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?w=256&h=256&fit=crop',
    coverUrl: 'https://images.unsplash.com/photo-1542816417-0983c9c9ad53?w=1200&h=600&fit=crop',
    screenshots: ['https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=800&fit=crop'],
    categoryId: 'cat-islamic', developerId: 'dev-1', developerName: 'استوديو نبض الرقمي',
    status: 'PUBLISHED', isFeatured: true, isEditorsChoice: true, isTrending: false,
    isDownloadDisabled: false, sortOrder: 2, ratingAvg: 4.95, ratingCount: 12450, downloadsCount: 2350000,
    ageRating: '4+', requirements: ['Android 8.0+', 'مساحة 65 ميجابايت'], tags: ['قرآن', 'أذكار', 'صلاة'],
    currentVersion: {
      id: 'ver-mihrab-5', appId: 'app-mihrab', versionName: '5.1.2', versionCode: 512, format: 'APK',
      sizeBytes: 39845888, sizeLabel: '38 MB', minOsVersion: 'Android 8+',
      changelog: 'إضافة المراجعة الصوتية للحفظ وتحسين ويدجت الشاشة الرئيسية.',
      downloadUrl: '#download-mihrab-5.1.2', sha256Checksum: '77a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5',
      releaseDate: '2026-12-10', isCurrent: true,
    },
    versions: [], createdAt: '2025-04-01T08:00:00Z', updatedAt: '2026-12-10T09:00:00Z',
  },
  {
    id: 'app-sahara-drift', slug: 'sahara-legends', name: 'أساطير الصحراء: السباق الكبير',
    shortDescription: 'لعبة سباقات صحراوية برسوميات عالية ومنافسة أونلاين.',
    fullDescription: 'انطلق في مسارات الكثبان الذهبية والمدن المستقبلية مع محرك فيزياء متقدم ولعب جماعي.',
    iconUrl: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=256&h=256&fit=crop',
    coverUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200&h=600&fit=crop',
    screenshots: ['https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=800&fit=crop'],
    categoryId: 'cat-games', developerId: 'dev-1', developerName: 'استوديو نبض الرقمي',
    status: 'PUBLISHED', isFeatured: true, isEditorsChoice: false, isTrending: true,
    isDownloadDisabled: false, sortOrder: 3, ratingAvg: 4.7, ratingCount: 6210, downloadsCount: 1540000,
    ageRating: '12+', requirements: ['Android 11.0+', 'رام 4 جيجابايت'], tags: ['سباقات', 'أكشن'],
    currentVersion: {
      id: 'ver-sahara-2', appId: 'app-sahara-drift', versionName: '2.0.8', versionCode: 208, format: 'AAB',
      sizeBytes: 314572800, sizeLabel: '300 MB', minOsVersion: 'Android 11+',
      changelog: 'إضافة حلبة العُلا الليلية و3 سيارات كهربائية جديدة.',
      downloadUrl: '#download-sahara-2.0.8', sha256Checksum: '55e4d3c2b1a09876543210fedcba9876',
      releaseDate: '2026-12-19', isCurrent: true,
    },
    versions: [], createdAt: '2025-11-05T10:00:00Z', updatedAt: '2026-12-19T14:30:00Z',
  },
  {
    id: 'app-qalam-studio', slug: 'qalam-design', name: 'قلم استوديو — التصميم الاحترافي',
    shortDescription: 'محرر متجهات وتصاميم جرافيكية بمكتبة خطوط عربية حصرية.',
    fullDescription: 'صمّم الشعارات والبوسترات وواجهات المواقع مع دعم الطبقات والتصدير بصيغة SVG وPDF.',
    iconUrl: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=256&h=256&fit=crop',
    coverUrl: 'https://images.unsplash.com/photo-1558655146-d09347e92766?w=1200&h=600&fit=crop',
    screenshots: ['https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&fit=crop'],
    categoryId: 'cat-design', developerId: 'dev-1', developerName: 'استوديو نبض الرقمي',
    status: 'PUBLISHED', isFeatured: false, isEditorsChoice: true, isTrending: true,
    isDownloadDisabled: false, sortOrder: 4, ratingAvg: 4.8, ratingCount: 1890, downloadsCount: 412000,
    ageRating: '4+', requirements: ['Android 10+'], tags: ['تصميم', 'فيكتور'],
    currentVersion: {
      id: 'ver-qalam-1', appId: 'app-qalam-studio', versionName: '1.9.4', versionCode: 194, format: 'APK',
      sizeBytes: 94371840, sizeLabel: '90 MB', minOsVersion: 'Android 10+',
      changelog: 'دعم القلم الذكي وحساسية الضغط وتصدير Figma.',
      downloadUrl: '#download-qalam-1.9.4', sha256Checksum: '22f3e4d5c6b7a8990011223344556677',
      releaseDate: '2026-12-14', isCurrent: true,
    },
    versions: [], createdAt: '2026-01-20T09:00:00Z', updatedAt: '2026-12-14T16:00:00Z',
  },
  {
    id: 'app-injaz-tasks', slug: 'injaz-workspace', name: 'إنجاز — إدارة المشاريع والفرق',
    shortDescription: 'نظّم مهامك اليومية، خطط لفرق العمل، وتابع الأهداف بسهولة.',
    fullDescription: 'مساحة عمل تجمع قوائم المهام ولوحات كانبان ومؤقت بومودورو بمزامنة فورية.',
    iconUrl: 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=256&h=256&fit=crop',
    coverUrl: 'https://images.unsplash.com/photo-1507925921958-8a62f3d1a50d?w=1200&h=600&fit=crop',
    screenshots: ['https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&fit=crop'],
    categoryId: 'cat-productivity', developerId: 'dev-1', developerName: 'استوديو نبض الرقمي',
    status: 'PUBLISHED', isFeatured: false, isEditorsChoice: false, isTrending: true,
    isDownloadDisabled: false, sortOrder: 5, ratingAvg: 4.6, ratingCount: 980, downloadsCount: 280500,
    ageRating: '4+', requirements: ['Android 9+'], tags: ['مهام', 'إدارة'],
    currentVersion: {
      id: 'ver-injaz-1', appId: 'app-injaz-tasks', versionName: '2.3.0', versionCode: 230, format: 'AAB',
      sizeBytes: 31457280, sizeLabel: '30 MB', minOsVersion: 'Android 9+',
      changelog: 'التكامل مع التقويم وإشعارات المواعيد الذكية.',
      downloadUrl: '#download-injaz-2.3.0', sha256Checksum: '33a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5',
      releaseDate: '2026-12-05', isCurrent: true,
    },
    versions: [], createdAt: '2026-03-10T10:00:00Z', updatedAt: '2026-12-05T10:00:00Z',
  },
  {
    id: 'app-pending-vault', slug: 'aman-vault', name: 'أمان فولت — مدير كلمات المرور',
    shortDescription: 'تشفير عسكري لحفظ كلمات المرور والمفاتيح الرقمية محلياً.',
    fullDescription: 'تطبيق قيد المراجعة الأمنية من فريق مَدَار قبل الإطلاق الرسمي.',
    iconUrl: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=256&h=256&fit=crop',
    coverUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&h=600&fit=crop',
    screenshots: [], categoryId: 'cat-tools', developerId: 'dev-1', developerName: 'استوديو نبض الرقمي',
    status: 'PENDING_REVIEW', isFeatured: false, isEditorsChoice: false, isTrending: false,
    isDownloadDisabled: false, sortOrder: 99, ratingAvg: 0, ratingCount: 0, downloadsCount: 0,
    ageRating: '12+', requirements: ['Android 10+'], tags: ['أمان', 'تشفير'],
    currentVersion: {
      id: 'ver-aman-1', appId: 'app-pending-vault', versionName: '1.0.0', versionCode: 100, format: 'APK',
      sizeBytes: 18874368, sizeLabel: '18 MB', minOsVersion: 'Android 10+',
      changelog: 'الإصدار الأولي للمراجعة.', downloadUrl: '#download-aman-1.0.0',
      sha256Checksum: 'pending-check', releaseDate: '2026-12-19', isCurrent: true,
    },
    versions: [], createdAt: '2026-12-19T19:00:00Z', updatedAt: '2026-12-19T19:00:00Z',
  },
];

export const INITIAL_BANNERS: HomeBanner[] = [
  {
    id: 'ban-1', title: 'جيل جديد من تطبيقات الذكاء الاصطناعي العربية',
    subtitle: 'اكتشف تطبيق "بيان AI 3.4" وتجارب إنتاجية مختارة بعناية من محرري مَدَار.',
    ctaLabel: 'استكشف الآن', targetPath: '/app/bayan-ai',
    imageUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=1400&h=600&fit=crop',
    accentColor: '#6366f1', isActive: true, order: 1,
  },
  {
    id: 'ban-2', title: 'موسم ألعاب الشتاء — حلبات جديدة مجاناً',
    subtitle: 'جرّب أساطير الصحراء بتحديثها الأضخم ودعم اللعب الجماعي المباشر.',
    ctaLabel: 'عرض الألعاب', targetPath: '/category/games',
    imageUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1400&h=600&fit=crop',
    accentColor: '#10b981', isActive: true, order: 2,
  },
];

export const INITIAL_REVIEWS: AppReview[] = [
  {
    id: 'rev-1', appId: 'app-bayan-ai', userId: 'usr-user-1', userName: 'أحمد السالم',
    userAvatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Ahmed',
    rating: 5, comment: 'أفضل تطبيق ذكاء اصطناعي جربته باللغة العربية، التصميم فخم والسرعة مذهلة.',
    helpfulCount: 42, isFlagged: false, createdAt: '2026-12-18T14:20:00Z',
  },
  {
    id: 'rev-2', appId: 'app-mihrab', userId: 'usr-user-1', userName: 'أحمد السالم',
    userAvatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Ahmed',
    rating: 5, comment: 'واجهة هادئة ومريحة للعين بدون أي إعلانات.',
    helpfulCount: 118, isFlagged: false, createdAt: '2026-12-12T08:10:00Z',
  },
];

export const INITIAL_REPORTS: AppReport[] = [
  {
    id: 'rep-1', appId: 'app-sahara-drift', appName: 'أساطير الصحراء: السباق الكبير',
    reporterId: 'usr-user-1', reason: 'مشكلة أداء',
    details: 'توقف مفاجئ عند الدخول لحلبة العُلا على الأجهزة متوسطة الأداء.',
    status: 'OPEN', createdAt: '2026-12-19T16:40:00Z',
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'not-1', userId: 'ALL', type: 'UPDATE', title: 'تحديث جديد لتطبيق بيان AI',
    message: 'الإصدار 3.4.0 متاح الآن بتحسينات كبيرة في السرعة.', link: '/app/bayan-ai',
    isRead: false, createdAt: '2026-12-18T12:05:00Z',
  },
  {
    id: 'not-2', userId: 'ALL', type: 'NEW_APP', title: 'اختيارات المحررين لهذا الأسبوع',
    message: 'تفقد قائمة أفضل تطبيقات الإنتاجية والتصميم المختارة.', link: '/explore',
    isRead: false, createdAt: '2026-12-17T09:00:00Z',
  },
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log-1', actorId: 'usr-admin-1', actorName: 'سارة العلي', actorRole: 'ADMIN',
    action: 'APPROVE_APP', targetType: 'APP', targetId: 'app-bayan-ai',
    details: 'تمت مراجعة والموافقة على نشر الإصدار 3.4.0 من تطبيق بيان AI',
    createdAt: '2026-12-18T11:55:00Z',
  },
];
