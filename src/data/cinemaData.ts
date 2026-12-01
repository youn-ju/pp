export type TheaterOperationalStatus = 'open' | 'construction' | 'temp_closed' | 'closed';

export interface BrandGuideItem {
  id: string;
  name: string;
  brand: 'CGV' | '롯데시네마' | '메가박스';
  desc: string;
  badge: string;
  locations: string;
  iconName: string;
  highlights: string[];
  techDetails: {
    projection: string;
    sound: string;
    aspectRatio: string;
  };
  formats: string[]; // constituent formats for hybrid matching
  category: '화질/스크린' | '사운드' | '체험/모션' | '프리미엄';
  imageUrl?: string;
  imageCaption?: string;
  galleryImages?: string[];
  status?: TheaterOperationalStatus;
  reopenDate?: string;
  statusNote?: string;
  isCustom?: boolean;
  isEdited?: boolean;
}

export interface TheaterStatusOverride {
  status: TheaterOperationalStatus;
  reopenDate?: string;
  statusNote?: string;
  updatedAt?: string;
}

export interface TheaterItem {
  id: number;
  region: '서울' | '경기/인천' | '부산/경남' | '대구/경북' | '충청/대전' | '호남/광주' | '강원/제주';
  brand: 'CGV' | '롯데시네마' | '메가박스' | '기타';
  name: string;
  format: string; // Primary display title
  formats: string[]; // All constituent formats (for hybrid matching)
  category: '화질/스크린' | '사운드' | '체험/모션' | '프리미엄';
  categories: ('화질/스크린' | '사운드' | '체험/모션' | '프리미엄')[];
  spec: string;
  screen: string;
  screenRatio: string;
  sound: string;
  bestSeat: string;
  bestSeatDetails: string;
  rating: number;
  reviewCount: number;
  isFlagship?: boolean;
  address?: string;
  features: string[];
  searchKeywords: string[];
  imageUrl?: string;
  imageCaption?: string;
  galleryImages?: string[];
  status?: TheaterOperationalStatus;
  reopenDate?: string;
  statusNote?: string;
  isCustom?: boolean;
  isEdited?: boolean;
  sourceUrl?: string;
}

export interface CompareCategory {
  id: string;
  title: string;
  badge: string;
  icon: string;
  desc: string;
  recommendedMovies: string[];
  formats: {
    name: string;
    brand: 'CGV' | '롯데시네마' | '메가박스' | '공통';
    score: number;
    pros: string;
    cons: string;
    bestFor: string;
    techPoints: string[];
  }[];
}

export interface ReviewItem {
  id: number;
  theater: string;
  format: string;
  tip: string;
  content: string;
  author: string;
  date: string;
  likes: number;
  rating: number;
  soundScore?: number;
  screenScore?: number;
}

export const BOOKING_URLS = {
  CGV: 'http://www.cgv.co.kr/ticket/',
  롯데시네마: 'https://www.lottecinema.co.kr/NLCHS/Ticketing',
  메가박스: 'https://www.megabox.co.kr/booking',
};

const BASE_URL = import.meta.env.BASE_URL.endsWith('/')
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;

export const HERO_CINEMA_IMAGE = `${BASE_URL}src/assets/images/hero_cinema_monograph_1795499448891.jpg`;

export const PRESET_CINEMA_PHOTOS = {
  imax: `${BASE_URL}src/assets/images/preset_imax_scale_1795499449128.jpg`,
  dolby: `${BASE_URL}src/assets/images/preset_dolby_acoustics_1795499449915.jpg`,
  motion4d: `${BASE_URL}src/assets/images/hero_cinema_monograph_1795499448891.jpg`,
  screenx: `${BASE_URL}src/assets/images/preset_imax_scale_1795499449128.jpg`,
  superplex: `${BASE_URL}src/assets/images/preset_imax_scale_1795499449128.jpg`,
  luxury: `${BASE_URL}src/assets/images/preset_luxury_lounge_1795499450628.jpg`,
  lounge: `${BASE_URL}src/assets/images/preset_luxury_lounge_1795499450628.jpg`,
  dining: `${BASE_URL}src/assets/images/preset_luxury_lounge_1795499450628.jpg`,
  sound: `${BASE_URL}src/assets/images/preset_dolby_acoustics_1795499449915.jpg`,
  boutique: `${BASE_URL}src/assets/images/preset_luxury_lounge_1795499450628.jpg`,
};

export const getDefaultCinemaImage = (formatName: string = '', brand: string = ''): string => {
  const lower = formatName.toLowerCase();
  if (lower.includes('imax') || lower.includes('아이맥스')) return PRESET_CINEMA_PHOTOS.imax;
  if (lower.includes('돌비') || lower.includes('dolby')) return PRESET_CINEMA_PHOTOS.dolby;
  if (lower.includes('ultra 4dx') || lower.includes('4dx') || lower.includes('mx4d') || lower.includes('4d')) return PRESET_CINEMA_PHOTOS.motion4d;
  if (lower.includes('screenx') || lower.includes('스크린엑스')) return PRESET_CINEMA_PHOTOS.screenx;
  if (lower.includes('수퍼플렉스') || lower.includes('super plex') || lower.includes('led')) return PRESET_CINEMA_PHOTOS.superplex;
  if (lower.includes('광음') || lower.includes('사운드') || lower.includes('우퍼') || lower.includes('아르떼')) return PRESET_CINEMA_PHOTOS.sound;
  if (lower.includes('템퍼') || lower.includes('tempur') || lower.includes('리클라이너') || lower.includes('recliner') || lower.includes('comfort') || lower.includes('living')) return PRESET_CINEMA_PHOTOS.luxury;
  if (lower.includes('셰프') || lower.includes('chef') || lower.includes('foret')) return PRESET_CINEMA_PHOTOS.dining;
  if (lower.includes('샤롯데') || lower.includes('charlotte') || lower.includes('private') || lower.includes('suite')) return PRESET_CINEMA_PHOTOS.lounge;
  if (lower.includes('부티크') || lower.includes('boutique') || lower.includes('gold') || lower.includes('premium') || lower.includes('sweet') || lower.includes('couple') || lower.includes('family') || lower.includes('kids')) return PRESET_CINEMA_PHOTOS.boutique;

  if (brand === 'CGV') return PRESET_CINEMA_PHOTOS.imax;
  if (brand === '메가박스') return PRESET_CINEMA_PHOTOS.dolby;
  if (brand === '롯데시네마') return PRESET_CINEMA_PHOTOS.superplex;
  return PRESET_CINEMA_PHOTOS.imax;
};

// ==========================================
// 1. ALL BRAND FORMATS (CGV 15, LOTTE 10, MEGABOX 9)
// ==========================================
export const cgvGuide: BrandGuideItem[] = [
  {
    id: 'cgv-imax',
    name: 'IMAX (아이맥스)',
    brand: 'CGV',
    badge: '초대형 26개관',
    desc: '국내 최대 규격의 커브드 스크린과 고해상도 IMAX 영사, 전용 멀티채널 입체음향을 갖춘 CGV 대표 대형 특별관.',
    locations: '용산아이파크몰, 천호, 왕십리, 영등포, 압구정, 광교, 동탄, 소풍, 스타필드위례, 의정부, 인천, 일산, 평택, 대구, 대전, 대전터미널, 서면, 센텀시티, 순천신대, 울산삼산, 전주효자, 창원더시티, 천안터미널, 천안펜타포트, 청주서문, 춘천',
    iconName: 'Maximize2',
    highlights: ['최대 31.3m x 22.4m 초대형 스케일', '1.43:1(용산 GT) / 1.90:1 화면비 확장', 'IMAX 12ch / 6ch 전용 오디오'],
    techDetails: {
      projection: 'IMAX Dual/Single 4K Laser & Digital Xenon',
      sound: 'IMAX 12-Channel / 6-Channel High Dynamic Audio',
      aspectRatio: '1.43:1 (용산 GT) / 1.90:1',
    },
    formats: ['IMAX', 'IMAX Laser', '아이맥스', '대화면'],
    category: '화질/스크린',
  },
  {
    id: 'cgv-ultra4dx',
    name: 'ULTRA 4DX (4DX + ScreenX 통합)',
    brand: 'CGV',
    badge: '하이브리드 9개관',
    desc: '오감 체감 모션체어(4DX)와 좌우 벽면 270도 3면 파노라마(ScreenX)가 하나로 결합된 세계 최초 복합 특별관.',
    locations: '용산아이파크몰, 왕십리, 상봉, 광교, 동수원, 일산, 대구, 센텀시티, 천안터미널',
    iconName: 'Wind',
    highlights: ['모션체어 + 3면 스크린 동시 체감', '21가지 환경 특수효과', '프라임석 익스트림 모션'],
    techDetails: {
      projection: '정면 레이저 영사 + 좌우 벽면 서라운드 빔',
      sound: '체감형 멀티 서라운드 사운드',
      aspectRatio: '2.70:1 파노라마 3면 윙',
    },
    formats: ['ULTRA 4DX', '4DX', 'ScreenX', '4DX Screen', '모션체어', '파노라마'],
    category: '체험/모션',
  },
  {
    id: 'cgv-4dx',
    name: '4DX (오감 모션 체험관)',
    brand: 'CGV',
    badge: '체감형 29개관',
    desc: '영화 장면에 맞춰 움직이는 모션체어와 물, 바람, 향기, 안개, 번개, 열풍 등 환경 효과가 어우러진 오감 체험관.',
    locations: '강변, 고덕강일, 방학, 신촌아트레온, 여의도, 연남, 영등포, 중계, 청담씨네시티, 계양, 동탄역, 부천, 신세계경기, 안산, 인천, 평택, 김해, 대구스타디움, 대구죽전, 서면, 아시아드, 울산삼산, 대전, 대전터미널, 천안펜타포트, 청주지웰시티, 광주첨단, 전주고사, 제주',
    iconName: 'Zap',
    highlights: ['롤러코스터급 상하좌우 모션체어', '번개·눈·비·바람·안개 실시간 연출', '액션/블록버스터 극한 체험'],
    techDetails: {
      projection: '디지털/레이저 고광량 영사',
      sound: '7.1ch 서라운드 사운드',
      aspectRatio: '시네마스코프 / 플랫',
    },
    formats: ['4DX', '모션체어', '체감'],
    category: '체험/모션',
  },
  {
    id: 'cgv-screenx',
    name: 'ScreenX (스크린엑스)',
    brand: 'CGV',
    badge: '3면 파노라마 45개관',
    desc: '정면 스크린을 넘어 좌우 양 벽면까지 270도 파노라마로 확장되어 영화 속 한가운데 둘러싸인 듯한 시야각을 제공.',
    locations: '강남, 고덕강일, 구로, 동대문, 등촌, 상봉, 성신여대입구, 신촌아트레온, 압구정, 여의도, 영등포, 왕십리, 용산아이파크몰, 중계, 천호, 홍대, 광교, 계양, 김포, 동수원, 배곧, 부천, 소풍, 안산, 야탑, 양주옥정, 오리, 의정부, 인천, 일산, 파주운정, 평택, 대구, 대구스타디움, 서면, 센텀시티, 울산삼산, 강릉, 대전터미널, 대전탄방, 세종, 천안터미널, 천안펜타포트, 청주지웰시티, 광주상무',
    iconName: 'Columns3',
    highlights: ['270도 3면 파노라마 시야각', '전용 실버스크린 확장 연출', '공연 실황·항공전 관람 최적'],
    techDetails: {
      projection: '멀티 프로젝션 3면 서라운드 빔 시스템',
      sound: '5.1 / 7.1 입체 서라운드',
      aspectRatio: '2.70:1 파노라마 와이드',
    },
    formats: ['ScreenX', '스크린엑스', '파노라마'],
    category: '화질/스크린',
  },
  {
    id: 'cgv-dolby-atmos',
    name: 'Dolby Atmos (돌비 애트모스)',
    brand: 'CGV',
    badge: '3D 공간음향 9개관+',
    desc: '천장과 벽면을 가득 채운 멀티 서라운드 스피커로 소리의 궤적을 3차원으로 실시간 배치하는 CGV 객체 기반 음향관.',
    locations: '용산아이파크몰, 왕십리, 영등포, 여의도, 경기광주, 신세계경기, 안성, 오산중앙, 서면삼정타워 (불광 예정)',
    iconName: 'Volume2',
    highlights: ['천장 오버헤드 포함 3D 공간 음향', '선명한 대사 전달력과 입체음장', '초고화질 레이저 영사 연동'],
    techDetails: {
      projection: '4K 레이저 프로젝터',
      sound: 'Dolby Atmos 3D 객체 기반 입체 음향',
      aspectRatio: '시네마스코프 / 플랫',
    },
    formats: ['Dolby Atmos', '돌비애트모스', '사운드'],
    category: '사운드',
  },
  {
    id: 'cgv-privatebox',
    name: 'PRIVATE BOX (프라이빗 박스)',
    brand: 'CGV',
    badge: '독립 부스 8개관',
    desc: '오페라 극장의 발코니석처럼 상영관 상단에 별도로 마련된 독립 박스형 공간. 개별 볼륨 조절 및 웰컴 어메니티 제공.',
    locations: '용산아이파크몰, 영등포, 압구정, 연남, 동탄, 인천, 서면상상마당, 천안터미널',
    iconName: 'Crown',
    highlights: ['소수 인원 독립 룸형 관람', '개별 음향 볼륨 조절 가능', '프라이빗 휴식 & 웰컴 패키지'],
    techDetails: {
      projection: '메인 상영관 영사 연동',
      sound: '박스 내부 전용 하이파이 스피커',
      aspectRatio: '메인관 화면 연동',
    },
    formats: ['PRIVATE BOX', '프라이빗박스', '독립부스', '프리미엄'],
    category: '프리미엄',
  },
  {
    id: 'cgv-suite-cinema',
    name: 'SUITE CINEMA (스위트 시네마)',
    brand: 'CGV',
    badge: '호텔 스위트룸 · 연남',
    desc: '호텔 스위트룸을 극장 안에 그대로 옮겨놓은 프라이빗 프리미엄 상영관. 거실형 라운지 소파와 최고급 공간 연출 제공.',
    locations: '연남',
    iconName: 'Sparkles',
    highlights: ['호텔 스위트룸 컨셉 인테리어', '편안한 거실형 고급 소파 좌석', '도심 속 아늑한 프리미엄 관람'],
    techDetails: {
      projection: '4K 레이저 고선명 프로젝션',
      sound: '프리미엄 하이파이 입체 음향',
      aspectRatio: '시네마스코프',
    },
    formats: ['SUITE CINEMA', '스위트시네마', '프리미엄'],
    category: '프리미엄',
  },
  {
    id: 'cgv-cinedechef',
    name: 'CINE de CHEF (씨네드쉐프)',
    brand: 'CGV',
    badge: '파인다이닝 3개관',
    desc: '호텔급 셰프 코스 요리 다이닝과 최고급 프리미엄 상영관(템퍼, 스트레스리스)을 함께 즐기는 복합 미식 문화 공간.',
    locations: '압구정, 용산아이파크몰, 센텀시티',
    iconName: 'Coffee',
    highlights: ['전문 셰프 코스 파인다이닝', '전용 버틀러 & 라운지 서비스', '템퍼/리클라이너 최고급 좌석'],
    techDetails: {
      projection: '4K 레이저 고해상도',
      sound: '마이어(Meyer) 하이엔드 사운드',
      aspectRatio: '시네마스코프',
    },
    formats: ['CINE de CHEF', '씨네드쉐프', '다이닝', '프리미엄'],
    category: '프리미엄',
  },
  {
    id: 'cgv-tempur',
    name: 'TEMPUR CINEMA (템퍼시네마)',
    brand: 'CGV',
    badge: '모션베드 침대관 4개관',
    desc: 'NASA 인증 템퍼(Tempur) 전동 모션 매트리스와 베개·담요를 구비해 침대에 누워 관람하는 궁극의 안락함.',
    locations: '압구정, 용산아이파크몰, 여의도, 센텀시티',
    iconName: 'Armchair',
    highlights: ['각도 조절 전동 모션 베드', '템퍼 오리지널 필로우 & 담요', '웰컴 음료/스낵 패키지'],
    techDetails: {
      projection: '4K 레이저 프로젝터',
      sound: '하이파이 공간 음향',
      aspectRatio: '와이드 시네마스코프',
    },
    formats: ['TEMPUR CINEMA', '템퍼시네마', '침대관', '리클라이너', '프리미엄'],
    category: '프리미엄',
  },
  {
    id: 'cgv-goldclass',
    name: 'GOLD CLASS (골드클래스)',
    brand: 'CGV',
    badge: '퍼스트클래스 5개관',
    desc: '최고급 가죽 리클라이너 좌석과 전용 라운지, 웰컴 음료 및 슬리퍼가 제공되는 항공기 퍼스트클래스 컨셉관.',
    locations: '왕십리, 서초그랑자이, 신세계경기, 오리, 울산삼산',
    iconName: 'Crown',
    highlights: ['풀 플랫 리클라이너 가죽 시트', '전용 라운지 & 테이블 콜 서비스', '웰컴 드링크·슬리퍼 제공'],
    techDetails: {
      projection: '디지털/레이저 고화질 영사',
      sound: '프리미엄 서라운드 시스템',
      aspectRatio: '시네마스코프',
    },
    formats: ['GOLD CLASS', '골드클래스', '리클라이너', '프리미엄'],
    category: '프리미엄',
  },
  {
    id: 'cgv-private-cinema',
    name: 'PRIVATE CINEMA (프라이빗 시네마)',
    brand: 'CGV',
    badge: '단독 대관 · 청담',
    desc: '소규모 모임이나 특별한 이벤트를 위해 상영관 전체를 단독으로 대관하여 이용할 수 있는 프라이빗 전용 상영관.',
    locations: '청담씨네시티',
    iconName: 'Crown',
    highlights: ['상영관 단독 프라이빗 대관', '청담씨네시티 플래그십 라운지', '맞춤형 행사·시사회 최적화'],
    techDetails: {
      projection: '4K 디지털/레이저 영사',
      sound: '프라이빗 전용 음향 시스템',
      aspectRatio: '표준 영화 규격',
    },
    formats: ['PRIVATE CINEMA', '프라이빗시네마', '단독대관', '프리미엄'],
    category: '프리미엄',
  },
  {
    id: 'cgv-premium',
    name: 'PREMIUM (프리미엄관)',
    brand: 'CGV',
    badge: '리클라이너 9개관',
    desc: '넓은 좌석 간격과 안락한 프리미엄 리클라이너 시트로 장시간 영화도 피로감 없이 쾌적하게 즐길 수 있는 특화관.',
    locations: '용산아이파크몰, 신촌아트레온, 동탄역, 용인, 이천, 청라, 나주, 춘천, 제주',
    iconName: 'Smile',
    highlights: ['전 좌석 쾌적한 리클라이너', '여유로운 앞뒤 레그룸', '장시간 대작 관람에 최적'],
    techDetails: {
      projection: '고선명 레이저/디지털 영사',
      sound: '7.1ch 입체 사운드',
      aspectRatio: '시네마스코프 / 플랫',
    },
    formats: ['PREMIUM', '프리미엄관', '리클라이너', '프리미엄'],
    category: '프리미엄',
  },
  {
    id: 'cgv-sweetbox',
    name: 'SWEET BOX (스위트박스)',
    brand: 'CGV',
    badge: '커플 특화 54개관',
    desc: '가운데 팔걸이가 없어 연인·가족·친구와 나란히 기대어 편안하게 영화를 감상할 수 있는 프리미엄 커플 특화 좌석.',
    locations: '강남, 강변, 구로, 명동, 미아, 불광, 성신여대입구, 신촌아트레온, 영등포, 왕십리, 용산아이파크몰, 청담씨네시티 등 전국 54개관',
    iconName: 'Sparkles',
    highlights: ['팔걸이 없는 넓은 2인 페어링 시트', '프라이빗 파티션으로 독립성 확보', '전국 최다 지점 보유 커플석'],
    techDetails: {
      projection: '메인 상영관 레이저/디지털 영사',
      sound: '메인 상영관 입체 사운드',
      aspectRatio: '표준 영화 규격',
    },
    formats: ['SWEET BOX', '스위트박스', '커플석', '프리미엄'],
    category: '프리미엄',
  },
  {
    id: 'cgv-cine-foret',
    name: 'CINE & FORET (씨네앤포레)',
    brand: 'CGV',
    badge: '자연 숲 컨셉 6개관',
    desc: '초록빛 천연 잔디 슬로프와 피톤치드 숲속 캠핑 감성 속에서 빈백, 카바나, 매트 좌석에 누워 관람하는 힐링 극장.',
    locations: '강변, 부천, 동수원, 일산, 천안터미널, 광주금남로',
    iconName: 'Smile',
    highlights: ['도심 속 숲속 피크닉 컨셉 극장', '빈백·카바나·매트 자유로운 자세', '실내 산소 발생기 및 청정 공기'],
    techDetails: {
      projection: '고선명 레이저 영사',
      sound: '공간 밸런스 서라운드 사운드',
      aspectRatio: '와이드 시네마스코프',
    },
    formats: ['CINE & FORET', '씨네앤포레', '자연컨셉', '빈백', '프리미엄'],
    category: '프리미엄',
  },
  {
    id: 'cgv-cine-livingroom',
    name: 'CINE & LIVING ROOM (씨네앤리빙룸)',
    brand: 'CGV',
    badge: '거실 컨셉 · 왕십리',
    desc: '내 집 거실처럼 아늑한 소파와 테이블, 은은한 스탠드 조명과 함께 편안하게 영화를 감상하는 리빙룸 컨셉 상영관.',
    locations: '왕십리',
    iconName: 'Armchair',
    highlights: ['따뜻한 거실 스타일 소파 좌석', '은은한 조명과 프라이빗 분위기', '국내 유일 왕십리 시그니처관'],
    techDetails: {
      projection: '고선명 영사 시스템',
      sound: '부드러운 하이파이 사운드',
      aspectRatio: '표준 와이드',
    },
    formats: ['CINE & LIVING ROOM', '씨네앤리빙룸', '소파관', '프리미엄'],
    category: '프리미엄',
  },
];

export const lotteGuide: BrandGuideItem[] = [
  {
    id: 'lotte-charlotte',
    name: 'CHARLOTTE (샤롯데)',
    brand: '롯데시네마',
    badge: '퍼스트클래스 10개관',
    desc: '전용 프리미엄 라운지, 웰컴 드링크·다과 서비스 및 180도 전동 가죽 리클라이너 좌석을 갖춘 롯데시네마 대표 럭셔리관.',
    locations: '월드타워, 에비뉴엘, 건대입구, 김포공항, 동탄, 안산, 평촌, 광주, 광복, 센텀시티',
    iconName: 'Crown',
    highlights: ['전용 프리미엄 라운지 & 웰컴 음료', '최대 180도 전동 리클라이너', '전용 호출 벨 개인 맞춤 케어'],
    techDetails: {
      projection: '4K 레이저 고해상도',
      sound: 'JBL 프리미엄 사운드 시스템',
      aspectRatio: '시네마스코프 와이드',
    },
    formats: ['CHARLOTTE', '샤롯데', '리클라이너', '라운지', '프리미엄'],
    category: '프리미엄',
  },
  {
    id: 'lotte-superplex',
    name: 'SUPER PLEX (수퍼플렉스)',
    brand: '롯데시네마',
    badge: '초대형 PLF 11개관',
    desc: '국내 최장 34m(월드타워) 초대형 와이드 스크린, 4K 듀얼 레이저, 돌비 애트모스 360 입체음향과 안락한 좌석을 결합한 PLF관.',
    locations: '월드타워, 은평, 동탄, 수원, 광명아울렛, 파주운정, 수지, 상인, 원주무실, 청주용암, 광복',
    iconName: 'Tv',
    highlights: ['최대 34m 국내 최장 와이드 스크린', 'Dolby Atmos 360 공간음향', '스위트/리클라이너 편안한 좌석'],
    techDetails: {
      projection: '바코(Barco) 4K 듀얼 레이저 프로젝터',
      sound: 'Dolby Atmos 360도 입체 음향',
      aspectRatio: '2.39:1 시네마스코프 울트라 와이드',
    },
    formats: ['SUPER PLEX', '수퍼플렉스', 'Dolby Atmos', '돌비애트모스', '대화면'],
    category: '화질/스크린',
  },
  {
    id: 'lotte-mx4d',
    name: 'SUPER MX4D (수퍼 MX4D)',
    brand: '롯데시네마',
    badge: '오감 모션 2개관',
    desc: '미국 MediaMation사의 오리지널 MX4D 시스템 탑재. 14가지 오감 모션 효과와 환경 특수효과로 역동적인 현장감 선사.',
    locations: '월드타워, 수원',
    iconName: 'Zap',
    highlights: ['14가지 오감 특수효과 (피칭·롤링·안개·바람)', '강력하고 정밀한 시트 모션', '4K 레이저 영사 연동'],
    techDetails: {
      projection: '4K 레이저 영사기',
      sound: '7.1ch / Dolby Atmos 연동',
      aspectRatio: '2.39:1 시네마스코프',
    },
    formats: ['SUPER MX4D', 'MX4D', '4D', '모션체어', '체험/모션'],
    category: '체험/모션',
  },
  {
    id: 'lotte-super-led',
    name: 'SUPER LED (수퍼 LED)',
    brand: '롯데시네마',
    badge: '자체발광 4개관',
    desc: '영사기 없이 대형 4K 시네마 LED 스크린에서 직접 빛을 내어 완벽한 블랙과 일반 영사기 대비 최대 10배 밝기를 구현하는 차세대 화질관.',
    locations: '건대입구, 수원, 센텀시티, 천안불당',
    iconName: 'Sparkles',
    highlights: ['자체발광 4K 시네마 LED 패널', '빛 번짐 없는 순수 블랙 & 고명암비', '일반관 대비 압도적 밝기와 색재현력'],
    techDetails: {
      projection: 'Cinema 4K Direct-View LED Screen',
      sound: '하만(Harman) JBL 오디오 튜닝',
      aspectRatio: '시네마스코프 / 플랫',
    },
    formats: ['SUPER LED', 'LED', '컬러리움', '화질/스크린'],
    category: '화질/스크린',
  },
  {
    id: 'lotte-kwangon',
    name: '광음시네마 (Kwang-on)',
    brand: '롯데시네마',
    badge: '초저음 우퍼 24개관',
    desc: '맞춤형 대구경 초저음 서브우퍼를 배치하여 폭발음, 엔진음, 비트의 진동을 온몸으로 직접 체감하는 전국 최다 음향 특화관.',
    locations: '월드타워, 건대입구, 김포공항, 노원, 도곡, 신림, 청량리, 홍대입구, 검단아라, 동탄, 부평역사, 성남중앙, 수원, 용인기흥, 은평, 대전센트럴, 동래, 부산본점, 울산, 창원, 수완, 군산몰, 원주무실, 제주연동',
    iconName: 'Activity',
    highlights: ['온몸을 울리는 강력한 서브우퍼 진동', '커스텀 튜닝 대구경 음향 인클로저', '합리적인 가격의 음향 특화 관람'],
    techDetails: {
      projection: '4K 고광량 레이저 프로젝터',
      sound: '광음 전용 커스텀 초저음 서브우퍼 시스템',
      aspectRatio: '2.39:1 / 1.85:1',
    },
    formats: ['광음시네마', 'Kwang-on', '사운드', '우퍼'],
    category: '사운드',
  },
  {
    id: 'lotte-kwangon-led',
    name: '광음LED (광음 + SUPER LED)',
    brand: '롯데시네마',
    badge: '화질+사운드 하이브리드 2개관',
    desc: '자체발광 4K LED 스크린의 초고화질 명암비와 광음시네마의 폭발적인 초저음 우퍼 진동을 동시에 결합한 차세대 복합관.',
    locations: '월드타워, 신림',
    iconName: 'Tv',
    highlights: ['자체발광 LED 초고화질 + 광음 우퍼 결합', '어두운 장면에서도 선명한 디테일', '음압과 색감을 동시에 잡은 하이브리드'],
    techDetails: {
      projection: '4K Cinema LED Direct-View',
      sound: '광음 전용 초저음 서브우퍼 & 서라운드',
      aspectRatio: '시네마스코프',
    },
    formats: ['광음LED', '광음시네마', 'LED', 'SUPER LED', '사운드'],
    category: '사운드',
  },
  {
    id: 'lotte-recliner',
    name: '리클라이너 (Recliner)',
    brand: '롯데시네마',
    badge: '전좌석 리클라이너 42개관',
    desc: '전 좌석을 푹신한 개인 전동 리클라이너 소파로 구성하여 다리를 쭉 뻗고 편안하게 영화에 몰입할 수 있는 힐링 상영관.',
    locations: '가양, 노원, 도곡, 신대방, 신림, 용산, 중랑, 동탄, 라페스타, 부평갈산, 성남중앙, 수원, 수지, 시화, 시흥장현, 용인역북, 주엽, 판교, 당진, 대전관저, 대전센트럴, 천안청당, 경주황성, 동성로, 상주, 영주, 포항, 프리미엄칠곡, 마산, 부산명지, 부산본점, 부산장림, 사천, 울산, 프리미엄경남대, 광주광산, 익산모헌, 전주송천, 남원주, 원주무실, 춘천, 제주연동',
    iconName: 'Armchair',
    highlights: ['전 좌석 개인 각도조절 전동 리클라이너', '넓은 앞뒤 간격과 독립형 사이드 테이블', '장시간 영화도 편안한 휴식 관람'],
    techDetails: {
      projection: '레이저 고선명 프로젝터',
      sound: '7.1ch 입체 서라운드',
      aspectRatio: '표준 영화 규격',
    },
    formats: ['리클라이너', '씨네컴포트', '프리미엄'],
    category: '프리미엄',
  },
  {
    id: 'lotte-cinefamily',
    name: 'Cinefamily (씨네패밀리)',
    brand: '롯데시네마',
    badge: '가족형 부스 3개관',
    desc: '가족 단위나 소규모 그룹이 다른 관객의 방해 없이 오붓하게 영화를 즐길 수 있는 독립형 부스·패밀리 특화 공간.',
    locations: '월드타워, 천안청당, 엠비씨네',
    iconName: 'Smile',
    highlights: ['가족·소모임 독립형 부스 좌석', '아이와 함께 와도 편안한 공간감', '프라이빗 가족 관람 최적화'],
    techDetails: {
      projection: '메인관 고선명 영사',
      sound: '밸런스 서라운드 사운드',
      aspectRatio: '표준 와이드',
    },
    formats: ['Cinefamily', '씨네패밀리', '가족관', '프리미엄'],
    category: '프리미엄',
  },
  {
    id: 'lotte-cinecouple',
    name: 'cineCouple (씨네커플)',
    brand: '롯데시네마',
    badge: '커플 특화 21개관',
    desc: '연인이나 단둘이 오붓하게 관람할 수 있도록 설계된 전용 커플 시트. 넓고 푹신한 좌석과 아늑한 좌석 배치 제공.',
    locations: '도곡, 월드타워, 합정, 부평역사, 북수원, 시흥장현, 인천아시아드, 인천터미널, 의정부민락, 파주운정, 향남, 대전관저, 서산, 청주용암, 상인, 광복, 사천, 오투, 진주혁신, 군산나운, 원주무실',
    iconName: 'Sparkles',
    highlights: ['연인을 위한 아늑한 2인 커플 소파', '넓은 좌석 간격과 시야 확보', '데이트 관람 최적화'],
    techDetails: {
      projection: '고선명 디지털/레이저 영사',
      sound: '입체 서라운드 사운드',
      aspectRatio: '표준 영화 규격',
    },
    formats: ['cineCouple', '씨네커플', '커플석', '프리미엄'],
    category: '프리미엄',
  },
  {
    id: 'lotte-arte',
    name: '아르떼 (ARTE)',
    brand: '롯데시네마',
    badge: '예술·독립영화 8개관',
    desc: '다양성 예술영화, 독립영화, 명작 클래식 및 시네필 큐레이션 작품을 상시 상영하는 롯데시네마의 예술영화 전용관.',
    locations: '노원, 신도림, 광교, 부평, 동성로, 광복, 센텀시티, 오투',
    iconName: 'Coffee',
    highlights: ['고품격 독립·예술영화 큐레이션 상영', 'GV·시네토크 등 시네필 이벤트', '쾌적한 전용관 감상 환경'],
    techDetails: {
      projection: '색감 왜곡 적은 표준 레퍼런스 영사',
      sound: '대사 명료도 특화 음향 튜닝',
      aspectRatio: '플랫 / 시네마스코프',
    },
    formats: ['아르떼', 'ARTE', '예술영화관', '프리미엄'],
    category: '프리미엄',
  },
];

export const megaGuide: BrandGuideItem[] = [
  {
    id: 'mega-dolby-cinema',
    name: 'Dolby Cinema (돌비시네마)',
    brand: '메가박스',
    badge: '시네필 원탑 8개관',
    desc: '돌비 비전(Dual 4K 레이저 HDR, 1,000,000:1 트루 블랙)과 돌비 애트모스(64ch 3D 공간음향)를 완벽히 통합한 국내 최고 스펙 상영관.',
    locations: '코엑스, 남양주현대아울렛스페이스원, 안성스타필드, 수원스타필드, 송도, 하남스타필드, 대전신세계아트앤사이언스, 대구신세계',
    iconName: 'Sparkles',
    highlights: ['0니트 순수 트루 블랙 & 1,000,000:1 명암비', 'Dolby Vision Dual 4K 6P Laser', 'Dolby Atmos 64ch 객체기반 3D 음향'],
    techDetails: {
      projection: 'Dolby Vision Dual 4K 6P Laser',
      sound: 'Dolby Atmos 64ch 정밀 3D 입체 음향',
      aspectRatio: '1.85:1 플랫 / 2.39:1 스코프',
    },
    formats: ['Dolby Cinema', '돌비시네마', 'Dolby Vision + Atmos', 'Dolby Atmos', '돌비비전', '돌비애트모스'],
    category: '사운드',
  },
  {
    id: 'mega-dolby-vision-atmos',
    name: 'Dolby Vision + Atmos (돌비 비전+애트모스)',
    brand: '메가박스',
    badge: '차세대 돌비 5개관',
    desc: '선명한 색감과 압도적 명암비의 돌비 비전(Dolby Vision) 화질과 입체 공간음향 돌비 애트모스(Dolby Atmos)를 모두 탑재한 차세대 프리미엄관.',
    locations: '구의이스트폴, 목동, 상암월드컵경기장, 고양스타필드, 청주터미널',
    iconName: 'Tv',
    highlights: ['Dolby Vision 고명암비 HDR 화질', 'Dolby Atmos 360도 입체 사운드', '최신 메가박스 표준 하이엔드 스펙'],
    techDetails: {
      projection: 'Dolby Vision 4K Laser HDR',
      sound: 'Dolby Atmos 객체 기반 3D 사운드',
      aspectRatio: '1.85:1 / 2.39:1',
    },
    formats: ['Dolby Vision + Atmos', 'Dolby Vision', 'Dolby Atmos', '돌비비전', '돌비애트모스'],
    category: '화질/스크린',
  },
  {
    id: 'mega-dolby-atmos',
    name: 'Dolby Atmos (돌비 애트모스)',
    brand: '메가박스',
    badge: '3D 공간음향 5개관',
    desc: '천장과 측후면 다중 스피커를 통해 소리의 궤적을 3차원으로 실시간 재현하여 현장감 넘치는 몰입을 선사하는 음향 특화관.',
    locations: '대전현대아울렛, 충주연수, 포항, 원주혁신, 전주혁신',
    iconName: 'Volume2',
    highlights: ['천장 오버헤드 포함 멀티 스피커', '정밀 객체 기반 사운드 트래킹', '균일한 음압 밸런스'],
    techDetails: {
      projection: '4K 레이저 프로젝터',
      sound: 'Dolby Atmos 64ch 프로세서',
      aspectRatio: '시네마스코프 / 플랫',
    },
    formats: ['Dolby Atmos', '돌비애트모스', '사운드'],
    category: '사운드',
  },
  {
    id: 'mega-mx4d',
    name: 'MEGA | MX4D',
    brand: '메가박스',
    badge: '오감 모션 3개관',
    desc: '영화 장면에 완벽히 싱크되는 미국 MediaMation 오리지널 모션 체어와 바람·물·안개·섬광 등 특수 효과를 결합한 체감관.',
    locations: '코엑스, 하남스타필드, 수원AK플라자',
    iconName: 'Zap',
    highlights: ['MediaMation 오리지널 모션체어', '역동적인 롤링·피칭·진동 효과', '바람·물·안개·향기 특수효과'],
    techDetails: {
      projection: '바코 4K 레이저 프로젝터',
      sound: '3D 입체 서라운드 사운드',
      aspectRatio: '2.39:1 시네마스코프',
    },
    formats: ['MEGA | MX4D', 'MX4D', '4D', '모션체어', '체험/모션'],
    category: '체험/모션',
  },
  {
    id: 'mega-led',
    name: 'MEGA | LED',
    brand: '메가박스',
    badge: '자체발광 LED 2개관',
    desc: '영사기 없이 대형 시네마 LED 디스플레이로 직접 빛을 구현하여 왜곡 없는 순수 블랙과 눈부신 선명도를 제공하는 화질 특화관.',
    locations: '코엑스, 구의이스트폴',
    iconName: 'Maximize2',
    highlights: ['완벽한 0니트 블랙 & 무한대 명암비', '균일한 화면 밝기 (코너 왜곡 제로)', '생생한 HDR 색재현력'],
    techDetails: {
      projection: 'Direct-View 4K Cinema LED Screen',
      sound: '프리미엄 입체 서라운드 튜닝',
      aspectRatio: '시네마스코프',
    },
    formats: ['MEGA | LED', 'LED', '화질/스크린'],
    category: '화질/스크린',
  },
  {
    id: 'mega-boutique',
    name: 'THE BOUTIQUE (더 부티크)',
    brand: '메가박스',
    badge: '호텔 부티크 7개관',
    desc: '특급 호텔 스위트룸 감성의 인테리어, 안락한 부티크 전용 좌석과 웰컴 서비스·전용 라운지를 제공하는 메가박스 럭셔리관.',
    locations: '코엑스, 센트럴, 더부티크목동현대백화점, 분당, 킨텍스, 하남스타필드, 대전신세계아트앤사이언스',
    iconName: 'Crown',
    highlights: ['호텔급 인테리어와 전용 라운지', '프리미엄 시트 & 웰컴 어메니티', '와인 콜키지 & 룸서비스 지원(스위트)'],
    techDetails: {
      projection: '4K 레이저 고선명 영사',
      sound: '마이어 / JBL 특화 음향',
      aspectRatio: '시네마스코프',
    },
    formats: ['THE BOUTIQUE', '더부티크', '부티크', '리클라이너', '프리미엄'],
    category: '프리미엄',
  },
  {
    id: 'mega-comfort',
    name: 'COMFORT (컴포트)',
    brand: '메가박스',
    badge: '넓은 좌석 39개관',
    desc: '더 넓은 좌석 간격과 양팔걸이 컴포트 시트를 구비하여 일반 티켓 수준의 합리적인 가격으로 쾌적하게 관람할 수 있는 특화관.',
    locations: '동대문, 목동, 상봉, 상암월드컵경기장, 신촌, 코엑스, 남양주, 백석, 송도, 시흥배곧, 용인기흥, 킨텍스, 파주운정, 하남 등 전국 39개관',
    iconName: 'Smile',
    highlights: ['개별 양팔걸이 & 넓은 좌석 너비', '더 여유로운 앞뒤 레그룸 공간', '합리적인 가격의 쾌적 관람'],
    techDetails: {
      projection: '레이저 고선명 프로젝션',
      sound: '7.1ch 입체 사운드',
      aspectRatio: '표준 영화 규격',
    },
    formats: ['COMFORT', '컴포트', '프리미엄'],
    category: '프리미엄',
  },
  {
    id: 'mega-le-recliner',
    name: 'LE RECLINER (르 리클라이너)',
    brand: '메가박스',
    badge: '리클라이너 8개관',
    desc: '인체공학적 설계의 최고급 전동 리클라이너 좌석을 전면 도입하여 편안하게 누워 몰입할 수 있는 메가박스 차세대 안락관.',
    locations: '강남, 구의이스트폴, 상암월드컵경기장, 코엑스, 분당, 송도, 인천학익, 청주터미널',
    iconName: 'Armchair',
    highlights: ['인체공학적 프리미엄 전동 리클라이너', 'USB 충전 포트 & 넓은 사이드 트레이', '장시간 관람 시 압도적 편안함'],
    techDetails: {
      projection: '4K 레이저 프로젝션',
      sound: '프리미엄 입체 서라운드',
      aspectRatio: '시네마스코프 / 플랫',
    },
    formats: ['LE RECLINER', '르리클라이너', '리클라이너', '프리미엄'],
    category: '프리미엄',
  },
  {
    id: 'mega-kids',
    name: 'MEGABOX KIDS (메가박스 키즈)',
    brand: '메가박스',
    badge: '어린이 특화 3개관',
    desc: '어린이 눈높이에 맞춘 밝은 조도와 안전한 좌석, 부드러운 음압 세팅으로 아이와 가족이 걱정 없이 함께 즐기는 키즈 전용관.',
    locations: '고양스타필드, 안성스타필드, 마산',
    iconName: 'Coffee',
    highlights: ['아이 눈높이 맞춤 밝기 & 안전 음량', '가족 동반 맞춤형 쾌적 좌석', '키즈 애니메이션·가족영화 최적'],
    techDetails: {
      projection: '눈이 편안한 저눈부심 영사',
      sound: '어린이 청력 보호 음압 세팅',
      aspectRatio: '표준 플랫/와이드',
    },
    formats: ['MEGABOX KIDS', '키즈관', '가족관', '프리미엄'],
    category: '프리미엄',
  },
];

// ==========================================
// 2. NATIONWIDE THEATERS DATABASE (ALL 220+ BRANCHES)
// ==========================================
type RegionType = TheaterItem['region'];
type BrandType = TheaterItem['brand'];
type CategoryType = TheaterItem['category'];

interface FormatMeta {
  category: CategoryType;
  specLabel: string;
  screen: string;
  ratio: string;
  sound: string;
  bestSeat: string;
  bestSeatDetails: string;
  features: string[];
  keywords: string[];
  baseRating: number;
}

const FORMAT_META: Record<string, FormatMeta> = {
  IMAX: {
    category: '화질/스크린',
    specLabel: 'IMAX 대형 커브드 스크린 & 전용 오디오',
    screen: 'IMAX 전용 대형 커브드 스크린',
    ratio: '1.90:1 / 1.43:1(용산)',
    sound: 'IMAX 12ch / 6ch 오디오',
    bestSeat: 'G, H, I열 중앙',
    bestSeatDetails: '스크린 높이가 높아 중후반부 정중앙 좌석에서 시야가 가장 꽉 차고 목 피로가 적습니다.',
    features: ['IMAX 확장 화면비', '대형 커브드 스크린', '전용 고출력 오디오'],
    keywords: ['imax', '아이맥스', '아맥', '대화면'],
    baseRating: 4.82,
  },
  'ULTRA 4DX': {
    category: '체험/모션',
    specLabel: '4DX 모션체어 + 270도 ScreenX 3면 융합',
    screen: '정면 스크린 + 좌우 3면 파노라마',
    ratio: '2.70:1 파노라마',
    sound: '4DX 다이내믹 서라운드',
    bestSeat: 'E, F, G열 중앙 (프라임존)',
    bestSeatDetails: '모션체어 체감 강도와 좌우 3면 파노라마 시야를 동시에 극대화할 수 있는 정중앙 중열 추천.',
    features: ['4DX 모션체어 결합', 'ScreenX 3면 파노라마', '21가지 환경 효과'],
    keywords: ['ultra4dx', 'ultra 4dx', '4dx', 'screenx', '4dx screen', '울트라포디', '모션', '스엑'],
    baseRating: 4.87,
  },
  '4DX': {
    category: '체험/모션',
    specLabel: '오감 체감 모션체어 & 환경 특수효과',
    screen: '표준 와이드 스크린',
    ratio: '2.39:1 / 1.85:1',
    sound: '7.1ch 서라운드 사운드',
    bestSeat: 'E, F열 정중앙',
    bestSeatDetails: '정중앙 좌석에서 상하좌우 모션 진동과 바람·물·안개 효과를 가장 균형 있게 체감할 수 있습니다.',
    features: ['모션체어 틸팅/진동', '바람·물·번개·안개 효과', '오감 체험 관람'],
    keywords: ['4dx', '포디', '모션체어', '오감체험'],
    baseRating: 4.74,
  },
  ScreenX: {
    category: '화질/스크린',
    specLabel: '270도 3면 확장 파노라마 스크린',
    screen: '정면 + 좌우 벽면 3면 확장 스크린',
    ratio: '2.70:1 파노라마',
    sound: '5.1 / 7.1 입체 서라운드',
    bestSeat: 'G, H, I열 중앙',
    bestSeatDetails: '좌우 벽면 화면까지 한눈에 담기 위해 중후열 정중앙 좌석이 가장 이상적입니다.',
    features: ['270도 3면 파노라마', '실버스크린 반사 설계', '콘서트·액션 몰입 최적화'],
    keywords: ['screenx', '스크린엑스', '스엑', '3면', '파노라마'],
    baseRating: 4.68,
  },
  'Dolby Atmos': {
    category: '사운드',
    specLabel: 'Dolby Atmos 객체 기반 3D 입체 음향',
    screen: '4K 레이저 고선명 스크린',
    ratio: '2.39:1 / 1.85:1',
    sound: 'Dolby Atmos 3D 공간음향',
    bestSeat: 'F, G, H열 정중앙',
    bestSeatDetails: '천장 탑 스피커와 서라운드 음장이 교차하는 정중앙 좌석이 사운드 스위트스팟입니다.',
    features: ['객체 기반 3D 입체 음향', '천장 오버헤드 스피커', '선명한 대사 명료도'],
    keywords: ['dolby atmos', '돌비애트모스', '애트모스', 'atmos', '사운드'],
    baseRating: 4.81,
  },
  'Dolby Cinema': {
    category: '사운드',
    specLabel: 'Dolby Vision Dual 4K + Dolby Atmos 64ch',
    screen: '돌비 시네마 전용 트루블랙 HDR 스크린',
    ratio: '1.85:1 / 2.39:1',
    sound: 'Dolby Atmos 64ch 3D 공간음향',
    bestSeat: 'G, H열 정중앙',
    bestSeatDetails: '돌비 비전 명암비와 64채널 애트모스 음장이 완벽히 수렴하는 중열 정중앙 추천.',
    features: ['1,000,000:1 트루 블랙', 'Dolby Vision HDR', 'Dolby Atmos 64ch'],
    keywords: ['dolby cinema', '돌비시네마', '돌비', '돌비비전', '돌비애트모스'],
    baseRating: 4.92,
  },
  'Dolby Vision + Atmos': {
    category: '화질/스크린',
    specLabel: 'Dolby Vision HDR + Dolby Atmos 입체음향',
    screen: 'Dolby Vision 4K 레이저 스크린',
    ratio: '1.85:1 / 2.39:1',
    sound: 'Dolby Atmos 3D 입체음향',
    bestSeat: 'F, G, H열 정중앙',
    bestSeatDetails: 'HDR 고명암비 화면과 천장 입체음향이 교차하는 중열 중앙이 최고 명당입니다.',
    features: ['Dolby Vision 4K HDR', 'Dolby Atmos 입체음향', '차세대 프리미엄 스펙'],
    keywords: ['dolby vision', 'dolby atmos', '돌비비전', '돌비애트모스', '돌비'],
    baseRating: 4.88,
  },
  'SUPER PLEX': {
    category: '화질/스크린',
    specLabel: '초대형 와이드 스크린 & Dolby Atmos 360',
    screen: '초대형 와이드 시네마스코프 스크린',
    ratio: '2.39:1 울트라 와이드',
    sound: 'Dolby Atmos 360 입체 사운드',
    bestSeat: 'F, G, H열 중앙',
    bestSeatDetails: '초대형 가로 화면을 한눈에 조망할 수 있는 중열 중앙 좌석 추천.',
    features: ['초대형 PLF 와이드 스크린', 'Dolby Atmos 360 사운드', '쾌적한 프리미엄 시트'],
    keywords: ['super plex', '수퍼플렉스', '수플', '돌비애트모스', '대화면'],
    baseRating: 4.80,
  },
  'SUPER MX4D': {
    category: '체험/모션',
    specLabel: '오리지널 MX4D 14가지 오감 모션체어',
    screen: '4K 레이저 와이드 스크린',
    ratio: '2.39:1',
    sound: 'MX4D 특화 입체 서라운드',
    bestSeat: 'E, F, G열 중앙',
    bestSeatDetails: 'F열 중앙에서 시트 모션과 특수효과를 가장 역동적으로 느낄 수 있습니다.',
    features: ['MediaMation 오리지널 MX4D', '14가지 오감 특수효과', '4K 레이저 영사'],
    keywords: ['super mx4d', 'mx4d', '4d', '모션체어'],
    baseRating: 4.82,
  },
  'SUPER LED': {
    category: '화질/스크린',
    specLabel: '자체발광 4K 시네마 LED 스크린',
    screen: '직접 발광 4K 시네마 LED 패널',
    ratio: '2.39:1',
    sound: '하만 JBL 프리미엄 사운드',
    bestSeat: 'E, F, G열 중앙',
    bestSeatDetails: '어느 각도에서도 밝기 저하가 없으며, 정중앙에서 완벽한 블랙 명암비를 감상할 수 있습니다.',
    features: ['자체발광 4K LED 패널', '빛 번짐 없는 순수 블랙', '고휘도 HDR 색재현'],
    keywords: ['super led', '수퍼led', 'led', '컬러리움', '오닉스'],
    baseRating: 4.78,
  },
  'MEGA | MX4D': {
    category: '체험/모션',
    specLabel: 'MediaMation MX4D 오감 모션체어',
    screen: '4K 레이저 와이드 스크린',
    ratio: '2.39:1',
    sound: '3D 입체 서라운드',
    bestSeat: 'E, F열 중앙',
    bestSeatDetails: 'F열 중앙 좌석이 시트 모션과 환경 효과 체험에 가장 좋습니다.',
    features: ['MediaMation 오리지널 모션', '환경 특수효과 연동', '4K 레이저 영사'],
    keywords: ['mx4d', 'mega mx4d', '4d', '모션체어'],
    baseRating: 4.79,
  },
  'MEGA | LED': {
    category: '화질/스크린',
    specLabel: '직접 발광 4K 시네마 LED 디스플레이',
    screen: '4K 직접 발광 Cinema LED 스크린',
    ratio: '2.39:1',
    sound: '프리미엄 입체 사운드',
    bestSeat: 'E, F, G열 중앙',
    bestSeatDetails: '화면 모서리 왜곡이 전혀 없어 중열 정중앙에서 선명한 화질을 만끽할 수 있습니다.',
    features: ['자체발광 4K LED', '완벽한 블랙 표현', '고명암비 선명도'],
    keywords: ['mega led', 'led', '시네마led'],
    baseRating: 4.84,
  },
  광음시네마: {
    category: '사운드',
    specLabel: '초저음 커스텀 서브우퍼 진동 특화 사운드',
    screen: '4K 고광량 레이저 스크린',
    ratio: '2.39:1 / 1.85:1',
    sound: '광음 전용 대구경 서브우퍼',
    bestSeat: 'F, G열 중앙',
    bestSeatDetails: '서브우퍼의 묵직한 저음 진동이 직관적으로 전달되는 중열 정중앙 추천.',
    features: ['대구경 초저음 서브우퍼', '진동 체감 음압 튜닝', '합리적 특별관 티켓가'],
    keywords: ['광음시네마', '광음', '우퍼', '사운드'],
    baseRating: 4.76,
  },
  광음LED: {
    category: '사운드',
    specLabel: '4K 시네마 LED 화질 + 광음 초저음 우퍼 융합',
    screen: '자체발광 4K 시네마 LED',
    ratio: '2.39:1',
    sound: '광음 전용 초저음 서브우퍼',
    bestSeat: 'E, F, G열 중앙',
    bestSeatDetails: 'LED의 선명한 명암비와 강력한 저음 진동을 동시에 잡는 중열 정중앙 추천.',
    features: ['4K LED + 광음 우퍼 결합', '압도적 암부 디테일', '폭발적 저음 타격감'],
    keywords: ['광음led', '광음', 'led', '사운드'],
    baseRating: 4.85,
  },
  CHARLOTTE: {
    category: '프리미엄',
    specLabel: '전용 라운지 & 180도 전동 리클라이너',
    screen: '4K 레이저 와이드 스크린',
    ratio: '2.39:1',
    sound: 'JBL 프리미엄 사운드',
    bestSeat: 'C, D열 중앙',
    bestSeatDetails: '소수 정예 럭셔리 상영관으로 전 좌석이 여유로우며 C·D열 중앙이 최적입니다.',
    features: ['전용 프리미엄 라운지', '180도 전동 가죽 리클라이너', '웰컴 음료/다과 서비스'],
    keywords: ['샤롯데', 'charlotte', '라운지', '리클라이너', '럭셔리'],
    baseRating: 4.84,
  },
  'THE BOUTIQUE': {
    category: '프리미엄',
    specLabel: '호텔 부티크 인테리어 & 프리미엄 시트',
    screen: '4K 레이저 고선명 스크린',
    ratio: '2.39:1',
    sound: '마이어 / JBL 특화 음향',
    bestSeat: 'C, D, E열 중앙',
    bestSeatDetails: '아늑한 부티크 공간감과 시야가 균형을 이루는 중열 중앙 좌석 추천.',
    features: ['호텔 부티크 감성 인테리어', '프리미엄 웰컴 패키지', '여유로운 좌석 배치'],
    keywords: ['더부티크', '부티크', 'the boutique', '스위트'],
    baseRating: 4.83,
  },
  'PRIVATE BOX': {
    category: '프리미엄',
    specLabel: '상단 독립형 부스 & 개별 음향 제어',
    screen: '메인관 스크린 연동',
    ratio: '메인관 연동',
    sound: '독립 부스 하이파이 스피커',
    bestSeat: '독립 2인/4인 박스 전 좌석',
    bestSeatDetails: '개별 룸 구조로 프라이빗한 관람과 자유로운 볼륨 조절이 가능합니다.',
    features: ['독립형 룸 부스', '개별 음향 볼륨 제어', '스타일러·웰컴 패키지'],
    keywords: ['프라이빗박스', 'private box', '독립관', '부스'],
    baseRating: 4.85,
  },
  'SUITE CINEMA': {
    category: '프리미엄',
    specLabel: '호텔 스위트룸 컨셉 거실형 프리미엄관',
    screen: '4K 레이저 고선명 스크린',
    ratio: '2.39:1',
    sound: '하이파이 서라운드',
    bestSeat: '소파 스위트석 중앙',
    bestSeatDetails: '모든 좌석이 스위트룸 소파 형태로 꾸며져 쾌적하게 감상할 수 있습니다.',
    features: ['호텔 스위트룸 인테리어', '소파 거실형 좌석', '프리미엄 휴식 공간'],
    keywords: ['스위트시네마', 'suite cinema', '연남', '스위트'],
    baseRating: 4.84,
  },
  'CINE de CHEF': {
    category: '프리미엄',
    specLabel: '셰프 파인다이닝 & 럭셔리 리클라이너',
    screen: '4K 레이저 스크린',
    ratio: '2.39:1',
    sound: '마이어(Meyer) 하이엔드 사운드',
    bestSeat: 'B, C열 중앙',
    bestSeatDetails: '다이닝 코스 후 최고급 좌석에서 프라이빗하게 감상 가능합니다.',
    features: ['프렌치/이탈리안 셰프 코스', '전용 버틀러 서비스', '최고급 리클라이너/침대'],
    keywords: ['씨네드쉐프', 'cine de chef', '다이닝', '파인다이닝'],
    baseRating: 4.88,
  },
  'TEMPUR CINEMA': {
    category: '프리미엄',
    specLabel: 'NASA 인증 템퍼 전동 모션베드 침대관',
    screen: '4K 레이저 스크린',
    ratio: '2.39:1',
    sound: '하이파이 공간 음향',
    bestSeat: 'B, C열 중앙 베드',
    bestSeatDetails: '전동 리모컨으로 침대 각도를 맞춰 누워 보기 좋은 중열 베드 추천.',
    features: ['템퍼 전동 모션베드', '베개·담요·슬리퍼 제공', '웰컴 드링크/스낵'],
    keywords: ['템퍼시네마', 'tempur', '침대관', '모션베드'],
    baseRating: 4.87,
  },
  'GOLD CLASS': {
    category: '프리미엄',
    specLabel: '퍼스트클래스 리클라이너 & 전용 라운지',
    screen: '고선명 레이저/디지털 스크린',
    ratio: '2.39:1',
    sound: '프리미엄 서라운드',
    bestSeat: 'B, C열 중앙',
    bestSeatDetails: '전 좌석 넓은 리클라이너로 중앙부 좌석이 스크린 감상에 가장 좋습니다.',
    features: ['풀 플랫 리클라이너', '전용 라운지', '웰컴 음료/슬리퍼'],
    keywords: ['골드클래스', 'gold class', '리클라이너'],
    baseRating: 4.78,
  },
  'PRIVATE CINEMA': {
    category: '프리미엄',
    specLabel: '단독 대관 전용 럭셔리 프라이빗관',
    screen: '4K 고선명 스크린',
    ratio: '1.85:1 / 2.39:1',
    sound: '전용 프라이빗 음향',
    bestSeat: '중앙 소파석',
    bestSeatDetails: '소규모 단독 대관 전용관으로 모든 좌석이 쾌적합니다.',
    features: ['단독 대관 서비스', '청담 플래그십 라운지', '맞춤형 이벤트 가능'],
    keywords: ['프라이빗시네마', 'private cinema', '청담', '대관'],
    baseRating: 4.85,
  },
  PREMIUM: {
    category: '프리미엄',
    specLabel: '전 좌석 프리미엄 리클라이너 특화관',
    screen: '고선명 레이저/디지털 스크린',
    ratio: '2.39:1',
    sound: '7.1ch 입체 사운드',
    bestSeat: 'D, E열 중앙',
    bestSeatDetails: '다리를 뻗을 수 있는 여유로운 공간과 균형 잡힌 시야의 중앙열 추천.',
    features: ['전 좌석 리클라이너', '넓은 레그룸', '피로 없는 장시간 관람'],
    keywords: ['premium', '프리미엄', '리클라이너'],
    baseRating: 4.72,
  },
  'SWEET BOX': {
    category: '프리미엄',
    specLabel: '팔걸이 없는 2인 커플 전용 프리미엄석',
    screen: '메인관 레이저/디지털 스크린',
    ratio: '표준 영화 규격',
    sound: '메인관 입체 사운드',
    bestSeat: '커플석 중앙 페어 좌석',
    bestSeatDetails: '독립 파티션이 적용된 2인용 좌석으로 커플·가족 관람에 좋습니다.',
    features: ['넓은 2인 커플석', '프라이빗 파티션', '가운데 팔걸이 없음'],
    keywords: ['sweet box', '스위트박스', '커플석'],
    baseRating: 4.65,
  },
  'CINE & FORET': {
    category: '프리미엄',
    specLabel: '숲속 캠핑 컨셉 빈백·카바나 힐링관',
    screen: '고선명 레이저 스크린',
    ratio: '2.39:1',
    sound: '공간 밸런스 사운드',
    bestSeat: '카바나 / 빈백 중앙존',
    bestSeatDetails: '자유로운 자세로 누울 수 있는 중후열 카바나·빈백 좌석이 가장 인기 있습니다.',
    features: ['천연 잔디 실내 숲 컨셉', '빈백·매트·카바나 좌석', '산소 청정 힐링 공간'],
    keywords: ['씨네앤포레', 'cine & foret', '포레', '빈백', '캠핑'],
    baseRating: 4.76,
  },
  'CINE & LIVING ROOM': {
    category: '프리미엄',
    specLabel: '거실 컨셉 안락 소파 전용관',
    screen: '고선명 와이드 스크린',
    ratio: '2.39:1',
    sound: '하이파이 서라운드',
    bestSeat: '거실 소파 중앙존',
    bestSeatDetails: '아늑한 리빙룸 테이블과 소파 구성으로 중앙 소파석이 편안합니다.',
    features: ['거실형 소파 좌석', '은은한 스탠드 조명', '왕십리 시그니처관'],
    keywords: ['씨네앤리빙룸', 'cine & living room', '리빙룸', '왕십리'],
    baseRating: 4.78,
  },
  리클라이너: {
    category: '프리미엄',
    specLabel: '전 좌석 개인 전동 리클라이너 소파관',
    screen: '레이저 고선명 스크린',
    ratio: '표준 영화 규격',
    sound: '7.1ch 입체 사운드',
    bestSeat: 'D, E, F열 중앙',
    bestSeatDetails: '원하는 각도로 등받이와 발받침을 조절해 누워 관람하기 좋은 중열 중앙 추천.',
    features: ['전 좌석 전동 리클라이너', '넓은 앞뒤 레그룸', '가성비 높은 휴식 관람'],
    keywords: ['리클라이너', '씨네컴포트', 'recliner'],
    baseRating: 4.71,
  },
  'LE RECLINER': {
    category: '프리미엄',
    specLabel: '메가박스 프리미엄 전동 리클라이너',
    screen: '4K 레이저 스크린',
    ratio: '2.39:1 / 1.85:1',
    sound: '프리미엄 입체 사운드',
    bestSeat: 'D, E, F열 중앙',
    bestSeatDetails: '인체공학적 리클라이너와 사이드 트레이가 구비된 중열 중앙 추천.',
    features: ['인체공학적 전동 리클라이너', 'USB 포트 & 트레이', '최상급 안락함'],
    keywords: ['le recliner', '르리클라이너', '리클라이너'],
    baseRating: 4.77,
  },
  COMFORT: {
    category: '프리미엄',
    specLabel: '양팔걸이 넓어진 레그룸 컴포트 시트',
    screen: '레이저 고선명 스크린',
    ratio: '표준 영화 규격',
    sound: '7.1ch 입체 사운드',
    bestSeat: 'F, G열 정중앙',
    bestSeatDetails: '양옆 간격이 넓어 쾌적하며 중열 중앙 좌석의 시야각이 가장 좋습니다.',
    features: ['넓어진 좌석 너비', '개별 양팔걸이 적용', '가성비 쾌적 관람'],
    keywords: ['comfort', '컴포트', '양팔걸이'],
    baseRating: 4.66,
  },
  Cinefamily: {
    category: '프리미엄',
    specLabel: '가족·소모임 독립형 부스 좌석',
    screen: '메인관 고선명 스크린',
    ratio: '표준 영화 규격',
    sound: '입체 서라운드 사운드',
    bestSeat: '패밀리 부스 중앙',
    bestSeatDetails: '독립된 가족형 부스로 어느 부스에서도 아늑하게 관람 가능합니다.',
    features: ['독립형 패밀리 부스', '아이 동반 관람 최적', '프라이빗 공간 설계'],
    keywords: ['cinefamily', '씨네패밀리', '가족관'],
    baseRating: 4.74,
  },
  cineCouple: {
    category: '프리미엄',
    specLabel: '연인을 위한 아늑한 2인 커플 시트',
    screen: '레이저/디지털 스크린',
    ratio: '표준 영화 규격',
    sound: '입체 서라운드 사운드',
    bestSeat: '커플석 중앙열',
    bestSeatDetails: '둘만의 독립된 넓은 커플 소파로 데이트 관람에 좋습니다.',
    features: ['2인 전용 커플 소파', '넓은 좌석 간격', '아늑한 데이트 공간'],
    keywords: ['cinecouple', '씨네커플', '커플석'],
    baseRating: 4.69,
  },
  아르떼: {
    category: '프리미엄',
    specLabel: '독립·예술영화 및 클래식 큐레이션 전용관',
    screen: '색감 왜곡 없는 레퍼런스 스크린',
    ratio: '플랫 / 시네마스코프',
    sound: '대사 명료도 특화 음향',
    bestSeat: 'E, F열 중앙',
    bestSeatDetails: '대사와 자막 집중도가 가장 높은 중열 중앙 좌석을 추천합니다.',
    features: ['예술·독립영화 상시 상영', 'GV·시네토크 특화관', '쾌적한 전용 공간'],
    keywords: ['아르떼', 'arte', '예술영화', '독립영화'],
    baseRating: 4.73,
  },
  'MEGABOX KIDS': {
    category: '프리미엄',
    specLabel: '어린이 눈높이 밝기·안전 음량 키즈관',
    screen: '눈이 편안한 저눈부심 스크린',
    ratio: '표준 영화 규격',
    sound: '어린이 청력 보호 음압',
    bestSeat: 'D, E열 중앙',
    bestSeatDetails: '아이와 보호자가 함께 시야를 편안히 맞추기 좋은 중열 추천.',
    features: ['밝은 실내 조도 유지', '청력 보호 음압 설계', '가족 동반 안전 좌석'],
    keywords: ['megabox kids', '키즈관', '어린이관', '가족관'],
    baseRating: 4.72,
  },
};

const FORMAT_PRIORITY = [
  'IMAX',
  'Dolby Cinema',
  'Dolby Vision + Atmos',
  'SUPER PLEX',
  'ULTRA 4DX',
  '광음LED',
  'MEGA | LED',
  'SUPER LED',
  'SUPER MX4D',
  'MEGA | MX4D',
  '4DX',
  'ScreenX',
  'Dolby Atmos',
  '광음시네마',
  'CINE de CHEF',
  'TEMPUR CINEMA',
  'CHARLOTTE',
  'THE BOUTIQUE',
  'PRIVATE BOX',
  'SUITE CINEMA',
  'GOLD CLASS',
  'PRIVATE CINEMA',
  'LE RECLINER',
  'PREMIUM',
  '리클라이너',
  'CINE & FORET',
  'CINE & LIVING ROOM',
  'COMFORT',
  'Cinefamily',
  'cineCouple',
  'SWEET BOX',
  '아르떼',
  'MEGABOX KIDS',
];

interface RawBranchEntry {
  brand: BrandType;
  branch: string;
  region: RegionType;
  formats: string[];
  note?: string;
}

const RAW_BRANCHES: RawBranchEntry[] = [
  // ==========================================
  // CGV (89개 지점, 정리 리스트 오타/중복 반영 완료)
  // ==========================================
  { brand: 'CGV', branch: '용산아이파크몰', region: '서울', formats: ['IMAX', 'ULTRA 4DX', 'ScreenX', 'Dolby Atmos', 'PRIVATE BOX', 'CINE de CHEF', 'TEMPUR CINEMA', 'PREMIUM', 'SWEET BOX'] },
  { brand: 'CGV', branch: '영등포', region: '서울', formats: ['IMAX', '4DX', 'ScreenX', 'Dolby Atmos', 'PRIVATE BOX', 'SWEET BOX'] },
  { brand: 'CGV', branch: '왕십리', region: '서울', formats: ['IMAX', 'ULTRA 4DX', 'ScreenX', 'Dolby Atmos', 'GOLD CLASS', 'SWEET BOX', 'CINE & LIVING ROOM'] },
  { brand: 'CGV', branch: '압구정', region: '서울', formats: ['IMAX', 'ScreenX', 'PRIVATE BOX', 'CINE de CHEF', 'TEMPUR CINEMA'] },
  { brand: 'CGV', branch: '여의도', region: '서울', formats: ['4DX', 'ScreenX', 'Dolby Atmos', 'TEMPUR CINEMA'] },
  { brand: 'CGV', branch: '천호', region: '서울', formats: ['IMAX', 'ScreenX'] },
  { brand: 'CGV', branch: '강남', region: '서울', formats: ['ScreenX', 'SWEET BOX'] },
  { brand: 'CGV', branch: '강변', region: '서울', formats: ['4DX', 'SWEET BOX', 'CINE & FORET'] },
  { brand: 'CGV', branch: '고덕강일', region: '서울', formats: ['4DX', 'ScreenX'] },
  { brand: 'CGV', branch: '구로', region: '서울', formats: ['ScreenX', 'SWEET BOX'] },
  { brand: 'CGV', branch: '동대문', region: '서울', formats: ['ScreenX'] },
  { brand: 'CGV', branch: '등촌', region: '서울', formats: ['ScreenX'] },
  { brand: 'CGV', branch: '명동', region: '서울', formats: ['SWEET BOX'] },
  { brand: 'CGV', branch: '미아', region: '서울', formats: ['SWEET BOX'] },
  { brand: 'CGV', branch: '방학', region: '서울', formats: ['4DX'] },
  { brand: 'CGV', branch: '불광', region: '서울', formats: ['SWEET BOX'], note: 'Dolby Atmos 오픈 예정' },
  { brand: 'CGV', branch: '상봉', region: '서울', formats: ['ULTRA 4DX', 'ScreenX'] },
  { brand: 'CGV', branch: '서초그랑자이', region: '서울', formats: ['GOLD CLASS'] },
  { brand: 'CGV', branch: '성신여대입구', region: '서울', formats: ['ScreenX', 'SWEET BOX'] },
  { brand: 'CGV', branch: '신촌아트레온', region: '서울', formats: ['4DX', 'ScreenX', 'PREMIUM', 'SWEET BOX'] },
  { brand: 'CGV', branch: '연남', region: '서울', formats: ['4DX', 'PRIVATE BOX', 'SUITE CINEMA'] },
  { brand: 'CGV', branch: '중계', region: '서울', formats: ['4DX', 'ScreenX'] },
  { brand: 'CGV', branch: '청담씨네시티', region: '서울', formats: ['4DX', 'PRIVATE CINEMA', 'SWEET BOX'] },
  { brand: 'CGV', branch: '홍대', region: '서울', formats: ['ScreenX'] },

  // CGV 경기/인천
  { brand: 'CGV', branch: '광교', region: '경기/인천', formats: ['IMAX', 'ULTRA 4DX', 'ScreenX'] },
  { brand: 'CGV', branch: '동탄', region: '경기/인천', formats: ['IMAX', 'PRIVATE BOX'] },
  { brand: 'CGV', branch: '동탄역', region: '경기/인천', formats: ['4DX', 'PREMIUM'] },
  { brand: 'CGV', branch: '동수원', region: '경기/인천', formats: ['ULTRA 4DX', 'ScreenX', 'CINE & FORET'] },
  { brand: 'CGV', branch: '일산', region: '경기/인천', formats: ['IMAX', 'ULTRA 4DX', 'ScreenX', 'SWEET BOX', 'CINE & FORET'] },
  { brand: 'CGV', branch: '인천', region: '경기/인천', formats: ['IMAX', '4DX', 'ScreenX', 'PRIVATE BOX', 'SWEET BOX'] },
  { brand: 'CGV', branch: '신세계경기', region: '경기/인천', formats: ['4DX', 'Dolby Atmos', 'GOLD CLASS', 'SWEET BOX'] },
  { brand: 'CGV', branch: '경기광주', region: '경기/인천', formats: ['Dolby Atmos'] },
  { brand: 'CGV', branch: '계양', region: '경기/인천', formats: ['4DX', 'ScreenX', 'SWEET BOX'] },
  { brand: 'CGV', branch: '김포', region: '경기/인천', formats: ['ScreenX'] },
  { brand: 'CGV', branch: '배곧', region: '경기/인천', formats: ['ScreenX'] },
  { brand: 'CGV', branch: '부천', region: '경기/인천', formats: ['4DX', 'ScreenX', 'SWEET BOX', 'CINE & FORET'] },
  { brand: 'CGV', branch: '부천역', region: '경기/인천', formats: ['SWEET BOX'] },
  { brand: 'CGV', branch: '부평', region: '경기/인천', formats: ['SWEET BOX'] },
  { brand: 'CGV', branch: '소풍', region: '경기/인천', formats: ['IMAX', 'ScreenX'] },
  { brand: 'CGV', branch: '스타필드위례', region: '경기/인천', formats: ['IMAX'] },
  { brand: 'CGV', branch: '안산', region: '경기/인천', formats: ['4DX', 'ScreenX', 'SWEET BOX'] },
  { brand: 'CGV', branch: '안성', region: '경기/인천', formats: ['Dolby Atmos'] },
  { brand: 'CGV', branch: '야탑', region: '경기/인천', formats: ['ScreenX'] },
  { brand: 'CGV', branch: '양주옥정', region: '경기/인천', formats: ['ScreenX'] },
  { brand: 'CGV', branch: '오리', region: '경기/인천', formats: ['ScreenX', 'GOLD CLASS', 'SWEET BOX'] },
  { brand: 'CGV', branch: '오산중앙', region: '경기/인천', formats: ['Dolby Atmos'] },
  { brand: 'CGV', branch: '용인', region: '경기/인천', formats: ['PREMIUM'] },
  { brand: 'CGV', branch: '의정부', region: '경기/인천', formats: ['IMAX', 'ScreenX', 'SWEET BOX'] },
  { brand: 'CGV', branch: '이천', region: '경기/인천', formats: ['PREMIUM', 'SWEET BOX'] },
  { brand: 'CGV', branch: '주안', region: '경기/인천', formats: ['SWEET BOX'] },
  { brand: 'CGV', branch: '청라', region: '경기/인천', formats: ['PREMIUM'] },
  { brand: 'CGV', branch: '파주운정', region: '경기/인천', formats: ['ScreenX'] },
  { brand: 'CGV', branch: '평택', region: '경기/인천', formats: ['IMAX', '4DX', 'ScreenX', 'SWEET BOX'] },

  // CGV 부산/경남
  { brand: 'CGV', branch: '센텀시티', region: '부산/경남', formats: ['IMAX', 'ULTRA 4DX', 'ScreenX', 'CINE de CHEF', 'TEMPUR CINEMA', 'SWEET BOX'] },
  { brand: 'CGV', branch: '서면', region: '부산/경남', formats: ['IMAX', '4DX', 'ScreenX'] },
  { brand: 'CGV', branch: '서면삼정타워', region: '부산/경남', formats: ['Dolby Atmos'] },
  { brand: 'CGV', branch: '서면상상마당', region: '부산/경남', formats: ['PRIVATE BOX'] },
  { brand: 'CGV', branch: '울산삼산', region: '부산/경남', formats: ['IMAX', '4DX', 'ScreenX', 'GOLD CLASS', 'SWEET BOX'] },
  { brand: 'CGV', branch: '창원더시티', region: '부산/경남', formats: ['IMAX', 'SWEET BOX'] },
  { brand: 'CGV', branch: '김해', region: '부산/경남', formats: ['4DX', 'SWEET BOX'] },
  { brand: 'CGV', branch: '대연', region: '부산/경남', formats: ['SWEET BOX'] },
  { brand: 'CGV', branch: '대한', region: '부산/경남', formats: ['SWEET BOX'] },
  { brand: 'CGV', branch: '동래', region: '부산/경남', formats: ['SWEET BOX'] },
  { brand: 'CGV', branch: '마산', region: '부산/경남', formats: ['SWEET BOX'] },
  { brand: 'CGV', branch: '아시아드', region: '부산/경남', formats: ['4DX', 'SWEET BOX'] },

  // CGV 대구/경북
  { brand: 'CGV', branch: '대구', region: '대구/경북', formats: ['IMAX', 'ULTRA 4DX', 'ScreenX'] },
  { brand: 'CGV', branch: '대구스타디움', region: '대구/경북', formats: ['4DX', 'ScreenX', 'SWEET BOX'] },
  { brand: 'CGV', branch: '대구죽전', region: '대구/경북', formats: ['4DX'] },
  { brand: 'CGV', branch: '대구이시아', region: '대구/경북', formats: ['SWEET BOX'] },
  { brand: 'CGV', branch: '대구한일', region: '대구/경북', formats: ['SWEET BOX'] },
  { brand: 'CGV', branch: '대구현대', region: '대구/경북', formats: ['SWEET BOX'] },
  { brand: 'CGV', branch: '구미', region: '대구/경북', formats: ['SWEET BOX'] },

  // CGV 충청/대전
  { brand: 'CGV', branch: '대전', region: '충청/대전', formats: ['IMAX', '4DX', 'SWEET BOX'] },
  { brand: 'CGV', branch: '대전터미널', region: '충청/대전', formats: ['IMAX', '4DX', 'ScreenX', 'SWEET BOX'] },
  { brand: 'CGV', branch: '대전가오', region: '충청/대전', formats: ['SWEET BOX'] },
  { brand: 'CGV', branch: '대전탄방', region: '충청/대전', formats: ['ScreenX'] },
  { brand: 'CGV', branch: '세종', region: '충청/대전', formats: ['ScreenX', 'SWEET BOX'] },
  { brand: 'CGV', branch: '천안펜타포트', region: '충청/대전', formats: ['IMAX', '4DX', 'ScreenX', 'SWEET BOX'] },
  { brand: 'CGV', branch: '천안터미널', region: '충청/대전', formats: ['IMAX', 'ULTRA 4DX', 'ScreenX', 'PRIVATE BOX', 'CINE & FORET'] },
  { brand: 'CGV', branch: '천안', region: '충청/대전', formats: ['SWEET BOX'] },
  { brand: 'CGV', branch: '청주서문', region: '충청/대전', formats: ['IMAX', 'SWEET BOX'] },
  { brand: 'CGV', branch: '청주지웰시티', region: '충청/대전', formats: ['4DX', 'ScreenX', 'SWEET BOX'] },
  { brand: 'CGV', branch: '당진', region: '충청/대전', formats: ['SWEET BOX'] },
  { brand: 'CGV', branch: '서산', region: '충청/대전', formats: ['SWEET BOX'] },
  { brand: 'CGV', branch: '홍성', region: '충청/대전', formats: ['SWEET BOX'] },

  // CGV 호남/광주
  { brand: 'CGV', branch: '전주효자', region: '호남/광주', formats: ['IMAX'] },
  { brand: 'CGV', branch: '전주고사', region: '호남/광주', formats: ['4DX'] },
  { brand: 'CGV', branch: '순천신대', region: '호남/광주', formats: ['IMAX'] },
  { brand: 'CGV', branch: '광주첨단', region: '호남/광주', formats: ['4DX', 'SWEET BOX'] },
  { brand: 'CGV', branch: '광주상무', region: '호남/광주', formats: ['ScreenX'] },
  { brand: 'CGV', branch: '광주금남로', region: '호남/광주', formats: ['CINE & FORET'] },
  { brand: 'CGV', branch: '나주', region: '호남/광주', formats: ['PREMIUM'] },
  { brand: 'CGV', branch: '익산', region: '호남/광주', formats: ['SWEET BOX'] },

  // CGV 강원/제주
  { brand: 'CGV', branch: '춘천', region: '강원/제주', formats: ['IMAX', 'PREMIUM', 'SWEET BOX'] },
  { brand: 'CGV', branch: '강릉', region: '강원/제주', formats: ['ScreenX', 'SWEET BOX'] },
  { brand: 'CGV', branch: '제주', region: '강원/제주', formats: ['4DX', 'PREMIUM'] },

  // ==========================================
  // 롯데시네마 (78개 지점, 정리 리스트 오타/중복 반영 완료)
  // ==========================================
  { brand: '롯데시네마', branch: '월드타워', region: '서울', formats: ['SUPER PLEX', 'CHARLOTTE', 'SUPER MX4D', '광음시네마', '광음LED', 'Cinefamily', 'cineCouple'] },
  { brand: '롯데시네마', branch: '건대입구', region: '서울', formats: ['CHARLOTTE', 'SUPER LED', '광음시네마'] },
  { brand: '롯데시네마', branch: '김포공항', region: '서울', formats: ['CHARLOTTE', '광음시네마'] },
  { brand: '롯데시네마', branch: '에비뉴엘', region: '서울', formats: ['CHARLOTTE'] },
  { brand: '롯데시네마', branch: '은평', region: '서울', formats: ['SUPER PLEX', '광음시네마'] },
  { brand: '롯데시네마', branch: '노원', region: '서울', formats: ['광음시네마', '리클라이너', '아르떼'] },
  { brand: '롯데시네마', branch: '신림', region: '서울', formats: ['광음시네마', '광음LED', '리클라이너'] },
  { brand: '롯데시네마', branch: '도곡', region: '서울', formats: ['광음시네마', '리클라이너', 'cineCouple'] },
  { brand: '롯데시네마', branch: '홍대입구', region: '서울', formats: ['광음시네마'] },
  { brand: '롯데시네마', branch: '청량리', region: '서울', formats: ['광음시네마'] },
  { brand: '롯데시네마', branch: '용산', region: '서울', formats: ['리클라이너'] },
  { brand: '롯데시네마', branch: '신대방', region: '서울', formats: ['리클라이너'] },
  { brand: '롯데시네마', branch: '가양', region: '서울', formats: ['리클라이너'] },
  { brand: '롯데시네마', branch: '중랑', region: '서울', formats: ['리클라이너'] },
  { brand: '롯데시네마', branch: '합정', region: '서울', formats: ['cineCouple'] },
  { brand: '롯데시네마', branch: '신도림', region: '서울', formats: ['아르떼'] },

  // 롯데시네마 경기/인천
  { brand: '롯데시네마', branch: '수원', region: '경기/인천', formats: ['SUPER PLEX', 'SUPER MX4D', 'SUPER LED', '광음시네마', '리클라이너'] },
  { brand: '롯데시네마', branch: '동탄', region: '경기/인천', formats: ['SUPER PLEX', 'CHARLOTTE', '광음시네마', '리클라이너'] },
  { brand: '롯데시네마', branch: '안산', region: '경기/인천', formats: ['CHARLOTTE'] },
  { brand: '롯데시네마', branch: '평촌', region: '경기/인천', formats: ['CHARLOTTE', '광음시네마'] },
  { brand: '롯데시네마', branch: '광명아울렛', region: '경기/인천', formats: ['SUPER PLEX'] },
  { brand: '롯데시네마', branch: '파주운정', region: '경기/인천', formats: ['SUPER PLEX', 'cineCouple'] },
  { brand: '롯데시네마', branch: '수지', region: '경기/인천', formats: ['SUPER PLEX', '리클라이너'] },
  { brand: '롯데시네마', branch: '성남중앙', region: '경기/인천', formats: ['광음시네마', '리클라이너'] },
  { brand: '롯데시네마', branch: '부평역사', region: '경기/인천', formats: ['광음시네마', 'cineCouple'] },
  { brand: '롯데시네마', branch: '용인기흥', region: '경기/인천', formats: ['광음시네마'] },
  { brand: '롯데시네마', branch: '검단아라', region: '경기/인천', formats: ['광음시네마'] },
  { brand: '롯데시네마', branch: '부평갈산', region: '경기/인천', formats: ['리클라이너'] },
  { brand: '롯데시네마', branch: '시흥장현', region: '경기/인천', formats: ['리클라이너', 'cineCouple'] },
  { brand: '롯데시네마', branch: '판교', region: '경기/인천', formats: ['리클라이너'] },
  { brand: '롯데시네마', branch: '용인역북', region: '경기/인천', formats: ['리클라이너'] },
  { brand: '롯데시네마', branch: '시화', region: '경기/인천', formats: ['리클라이너'] },
  { brand: '롯데시네마', branch: '라페스타', region: '경기/인천', formats: ['리클라이너'] },
  { brand: '롯데시네마', branch: '주엽', region: '경기/인천', formats: ['리클라이너'] },
  { brand: '롯데시네마', branch: '북수원', region: '경기/인천', formats: ['cineCouple'] },
  { brand: '롯데시네마', branch: '인천아시아드', region: '경기/인천', formats: ['cineCouple'] },
  { brand: '롯데시네마', branch: '향남', region: '경기/인천', formats: ['cineCouple'] },
  { brand: '롯데시네마', branch: '인천터미널', region: '경기/인천', formats: ['cineCouple'] },
  { brand: '롯데시네마', branch: '의정부민락', region: '경기/인천', formats: ['cineCouple'] },
  { brand: '롯데시네마', branch: '부평', region: '경기/인천', formats: ['아르떼'] },
  { brand: '롯데시네마', branch: '광교', region: '경기/인천', formats: ['아르떼'] },

  // 롯데시네마 부산/경남
  { brand: '롯데시네마', branch: '광복', region: '부산/경남', formats: ['SUPER PLEX', 'CHARLOTTE', 'cineCouple', '아르떼'] },
  { brand: '롯데시네마', branch: '센텀시티', region: '부산/경남', formats: ['CHARLOTTE', 'SUPER LED', '아르떼'] },
  { brand: '롯데시네마', branch: '울산', region: '부산/경남', formats: ['광음시네마', '리클라이너'] },
  { brand: '롯데시네마', branch: '부산본점', region: '부산/경남', formats: ['광음시네마', '리클라이너'] },
  { brand: '롯데시네마', branch: '동래', region: '부산/경남', formats: ['광음시네마'] },
  { brand: '롯데시네마', branch: '창원', region: '부산/경남', formats: ['광음시네마'] },
  { brand: '롯데시네마', branch: '사천', region: '부산/경남', formats: ['리클라이너', 'cineCouple'] },
  { brand: '롯데시네마', branch: '부산명지', region: '부산/경남', formats: ['리클라이너'] },
  { brand: '롯데시네마', branch: '부산장림', region: '부산/경남', formats: ['리클라이너'] },
  { brand: '롯데시네마', branch: '프리미엄경남대', region: '부산/경남', formats: ['리클라이너'] },
  { brand: '롯데시네마', branch: '마산', region: '부산/경남', formats: ['리클라이너'] },
  { brand: '롯데시네마', branch: '엠비씨네', region: '부산/경남', formats: ['Cinefamily'] },
  { brand: '롯데시네마', branch: '진주혁신', region: '부산/경남', formats: ['cineCouple'] },
  { brand: '롯데시네마', branch: '오투', region: '부산/경남', formats: ['cineCouple', '아르떼'] },

  // 롯데시네마 대구/경북
  { brand: '롯데시네마', branch: '상인', region: '대구/경북', formats: ['SUPER PLEX', 'cineCouple'] },
  { brand: '롯데시네마', branch: '동성로', region: '대구/경북', formats: ['리클라이너', '아르떼'] },
  { brand: '롯데시네마', branch: '프리미엄칠곡', region: '대구/경북', formats: ['리클라이너'] },
  { brand: '롯데시네마', branch: '포항', region: '대구/경북', formats: ['리클라이너'] },
  { brand: '롯데시네마', branch: '영주', region: '대구/경북', formats: ['리클라이너'] },
  { brand: '롯데시네마', branch: '상주', region: '대구/경북', formats: ['리클라이너'] },
  { brand: '롯데시네마', branch: '경주황성', region: '대구/경북', formats: ['리클라이너'] },

  // 롯데시네마 충청/대전
  { brand: '롯데시네마', branch: '청주용암', region: '충청/대전', formats: ['SUPER PLEX', 'cineCouple'] },
  { brand: '롯데시네마', branch: '천안불당', region: '충청/대전', formats: ['SUPER LED'] },
  { brand: '롯데시네마', branch: '대전센트럴', region: '충청/대전', formats: ['광음시네마', '리클라이너'] },
  { brand: '롯데시네마', branch: '천안청당', region: '충청/대전', formats: ['리클라이너', 'Cinefamily'] },
  { brand: '롯데시네마', branch: '당진', region: '충청/대전', formats: ['리클라이너'] },
  { brand: '롯데시네마', branch: '대전관저', region: '충청/대전', formats: ['리클라이너', 'cineCouple'] },
  { brand: '롯데시네마', branch: '서산', region: '충청/대전', formats: ['cineCouple'] },

  // 롯데시네마 호남/광주
  { brand: '롯데시네마', branch: '광주', region: '호남/광주', formats: ['CHARLOTTE'] },
  { brand: '롯데시네마', branch: '군산몰', region: '호남/광주', formats: ['광음시네마'] },
  { brand: '롯데시네마', branch: '수완', region: '호남/광주', formats: ['광음시네마'] },
  { brand: '롯데시네마', branch: '전주송천', region: '호남/광주', formats: ['리클라이너'] },
  { brand: '롯데시네마', branch: '익산모헌', region: '호남/광주', formats: ['리클라이너'] },
  { brand: '롯데시네마', branch: '광주광산', region: '호남/광주', formats: ['리클라이너'] },
  { brand: '롯데시네마', branch: '군산나운', region: '호남/광주', formats: ['cineCouple'] },

  // 롯데시네마 강원/제주
  { brand: '롯데시네마', branch: '원주무실', region: '강원/제주', formats: ['SUPER PLEX', '광음시네마', '리클라이너', 'cineCouple'] },
  { brand: '롯데시네마', branch: '제주연동', region: '강원/제주', formats: ['광음시네마', '리클라이너'] },
  { brand: '롯데시네마', branch: '춘천', region: '강원/제주', formats: ['리클라이너'] },
  { brand: '롯데시네마', branch: '남원주', region: '강원/제주', formats: ['리클라이너'] },

  // ==========================================
  // 메가박스 (54개 지점, 정리 리스트 오타/수원 교정 반영 완료)
  // ==========================================
  { brand: '메가박스', branch: '코엑스', region: '서울', formats: ['Dolby Cinema', 'MEGA | MX4D', 'MEGA | LED', 'THE BOUTIQUE', 'COMFORT', 'LE RECLINER'] },
  { brand: '메가박스', branch: '구의이스트폴', region: '서울', formats: ['Dolby Vision + Atmos', 'MEGA | LED', 'LE RECLINER'] },
  { brand: '메가박스', branch: '목동', region: '서울', formats: ['Dolby Vision + Atmos', 'COMFORT'] },
  { brand: '메가박스', branch: '상암월드컵경기장', region: '서울', formats: ['Dolby Vision + Atmos', 'COMFORT', 'LE RECLINER'] },
  { brand: '메가박스', branch: '더부티크목동현대백화점', region: '서울', formats: ['THE BOUTIQUE'] },
  { brand: '메가박스', branch: '센트럴', region: '서울', formats: ['THE BOUTIQUE'] },
  { brand: '메가박스', branch: '강남', region: '서울', formats: ['LE RECLINER'] },
  { brand: '메가박스', branch: '동대문', region: '서울', formats: ['COMFORT'] },
  { brand: '메가박스', branch: '상봉', region: '서울', formats: ['COMFORT'] },
  { brand: '메가박스', branch: '신촌', region: '서울', formats: ['COMFORT'] },

  // 메가박스 경기/인천
  { brand: '메가박스', branch: '남양주현대아울렛스페이스원', region: '경기/인천', formats: ['Dolby Cinema', 'COMFORT'] },
  { brand: '메가박스', branch: '수원스타필드', region: '경기/인천', formats: ['Dolby Cinema'] },
  { brand: '메가박스', branch: '안성스타필드', region: '경기/인천', formats: ['Dolby Cinema', 'MEGABOX KIDS'] },
  { brand: '메가박스', branch: '송도', region: '경기/인천', formats: ['Dolby Cinema', 'COMFORT', 'LE RECLINER'] },
  { brand: '메가박스', branch: '하남스타필드', region: '경기/인천', formats: ['Dolby Cinema', 'MEGA | MX4D', 'THE BOUTIQUE'] },
  { brand: '메가박스', branch: '고양스타필드', region: '경기/인천', formats: ['Dolby Vision + Atmos', 'MEGABOX KIDS'] },
  { brand: '메가박스', branch: '수원AK플라자', region: '경기/인천', formats: ['MEGA | MX4D'] },
  { brand: '메가박스', branch: '분당', region: '경기/인천', formats: ['THE BOUTIQUE', 'LE RECLINER'] },
  { brand: '메가박스', branch: '킨텍스', region: '경기/인천', formats: ['THE BOUTIQUE', 'COMFORT'] },
  { brand: '메가박스', branch: '검단', region: '경기/인천', formats: ['COMFORT'] },
  { brand: '메가박스', branch: '남양주', region: '경기/인천', formats: ['COMFORT'] },
  { brand: '메가박스', branch: '동탄', region: '경기/인천', formats: ['COMFORT'] },
  { brand: '메가박스', branch: '백석', region: '경기/인천', formats: ['COMFORT'] },
  { brand: '메가박스', branch: '시흥배곧', region: '경기/인천', formats: ['COMFORT'] },
  { brand: '메가박스', branch: '용인기흥', region: '경기/인천', formats: ['COMFORT'] },
  { brand: '메가박스', branch: '용인테크노밸리', region: '경기/인천', formats: ['COMFORT'] },
  { brand: '메가박스', branch: '청라지젤', region: '경기/인천', formats: ['COMFORT'] },
  { brand: '메가박스', branch: '파주금촌', region: '경기/인천', formats: ['COMFORT'] },
  { brand: '메가박스', branch: '파주운정', region: '경기/인천', formats: ['COMFORT'] },
  { brand: '메가박스', branch: '인천학익', region: '경기/인천', formats: ['LE RECLINER'] },

  // 메가박스 대구/경북
  { brand: '메가박스', branch: '대구신세계', region: '대구/경북', formats: ['Dolby Cinema', 'THE BOUTIQUE'] },
  { brand: '메가박스', branch: '포항', region: '대구/경북', formats: ['Dolby Atmos', 'COMFORT'] },

  // 메가박스 충청/대전
  { brand: '메가박스', branch: '대전신세계아트앤사이언스', region: '충청/대전', formats: ['Dolby Cinema', 'THE BOUTIQUE', 'COMFORT'] },
  { brand: '메가박스', branch: '청주터미널', region: '충청/대전', formats: ['Dolby Vision + Atmos', 'LE RECLINER'] },
  { brand: '메가박스', branch: '대전현대아울렛', region: '충청/대전', formats: ['Dolby Atmos'] },
  { brand: '메가박스', branch: '충주연수', region: '충청/대전', formats: ['Dolby Atmos', 'COMFORT'] },
  { brand: '메가박스', branch: '대전', region: '충청/대전', formats: ['COMFORT'] },
  { brand: '메가박스', branch: '세종청사', region: '충청/대전', formats: ['COMFORT'] },
  { brand: '메가박스', branch: '천안', region: '충청/대전', formats: ['COMFORT'] },
  { brand: '메가박스', branch: '청주사창', region: '충청/대전', formats: ['COMFORT'] },

  // 메가박스 부산/경남
  { brand: '메가박스', branch: '마산', region: '부산/경남', formats: ['COMFORT', 'MEGABOX KIDS'] },
  { brand: '메가박스', branch: '덕천', region: '부산/경남', formats: ['COMFORT'] },
  { brand: '메가박스', branch: '부산대', region: '부산/경남', formats: ['COMFORT'] },
  { brand: '메가박스', branch: '사상', region: '부산/경남', formats: ['COMFORT'] },
  { brand: '메가박스', branch: '양산', region: '부산/경남', formats: ['COMFORT'] },
  { brand: '메가박스', branch: '양산중산', region: '부산/경남', formats: ['COMFORT'] },
  { brand: '메가박스', branch: '울산', region: '부산/경남', formats: ['COMFORT'] },
  { brand: '메가박스', branch: '창원내서', region: '부산/경남', formats: ['COMFORT'] },
  { brand: '메가박스', branch: '해운대', region: '부산/경남', formats: ['COMFORT'] },

  // 메가박스 호남/광주
  { brand: '메가박스', branch: '전주혁신', region: '호남/광주', formats: ['Dolby Atmos', 'COMFORT'] },
  { brand: '메가박스', branch: '광주상무', region: '호남/광주', formats: ['COMFORT'] },
  { brand: '메가박스', branch: '광주하남', region: '호남/광주', formats: ['COMFORT'] },

  // 메가박스 강원/제주
  { brand: '메가박스', branch: '원주혁신', region: '강원/제주', formats: ['Dolby Atmos'] },
  { brand: '메가박스', branch: '춘천석사', region: '강원/제주', formats: ['COMFORT'] },
];

const FLAGSHIP_OVERRIDES: Record<string, Partial<TheaterItem>> = {
  'CGV|용산아이파크몰': {
    spec: '1.43:1 GT Dual Laser · ULTRA 4DX · 3D Atmos 등 9개 특별관 총집결',
    screen: '31.3m x 22.4m (국내 최대 IMAX GT 스크린)',
    screenRatio: '1.43:1 GT',
    sound: 'IMAX 12ch Laser & Dolby Atmos',
    bestSeat: 'IMAX I열 19번 / ULTRA 4DX E~G열 중앙',
    bestSeatDetails: 'IMAX는 I열 19번이 시야각 정중앙 골든존. ULTRA 4DX 프라임석(E~G열) 중앙이 모션과 3면 시야의 최고 명당.',
    rating: 4.96,
    reviewCount: 382,
    isFlagship: true,
    address: '서울특별시 용산구 한강대로23길 55 아이파크몰 6층',
    searchKeywords: ['용아맥', '용포디', '용산', 'gt', 'i열19번', '아맥', '스엑', '돌비애트모스'],
  },
  '메가박스|코엑스': {
    spec: 'Dolby Vision Dual 4K · Atmos 64ch · MEGA LED · MX4D 등 6개 특별관',
    screen: '19.5m x 11.2m (국내 1호 돌비시네마)',
    screenRatio: '2.39:1 스코프',
    sound: 'Dolby Atmos 64ch 3D 서라운드',
    bestSeat: 'G, H, I열 11~14번 중앙',
    bestSeatDetails: 'H열 12, 13번이 사운드 스위트스팟과 시야각이 완벽히 일치하는 최고의 명당 좌석.',
    rating: 4.93,
    reviewCount: 312,
    isFlagship: true,
    address: '서울특별시 강남구 봉은사로 524 코엑스몰 지하 2층',
    searchKeywords: ['코돌비', '코엑스', '삼성역', '돌비시네마', 'mx4d', 'led', '부티크'],
  },
  '롯데시네마|월드타워': {
    spec: '34m 국내 최장 수퍼플렉스 · 광음LED · MX4D · 샤롯데 등 7개 특별관',
    screen: '34.0m x 13.8m (국내 최장 와이드 스크린)',
    screenRatio: '2.39:1 울트라 와이드',
    sound: 'Dolby Atmos 360 & 광음 서브우퍼',
    bestSeat: '수플 F~H열 14~20번 중앙',
    bestSeatDetails: '스크린이 좌우로 매우 넓어 F~H열 중앙에서 전체 파노라마와 입체음향을 조망하기에 최상.',
    rating: 4.88,
    reviewCount: 260,
    isFlagship: true,
    address: '서울특별시 송파구 올림픽로 300 롯데월드몰 7층~11층',
    searchKeywords: ['월수플', '월드타워', '롯데월드타워', '잠실', '수퍼플렉스', '광음led', '샤롯데'],
  },
  '메가박스|남양주현대아울렛스페이스원': {
    spec: '국내 최대급 돌비시네마 스크린 & 레퍼런스 스튜디오 음향',
    screen: '20.5m x 11.5m (국내 돌비 중 최대급)',
    screenRatio: '1.85:1 플랫',
    sound: 'Dolby Atmos 레퍼런스 튜닝',
    bestSeat: 'H, I, J열 9~15번 중앙',
    bestSeatDetails: '단차가 높아 시야 가림이 없으며 I열 중앙이 사운드 울림과 시야가 가장 완벽한 시네필 성지.',
    rating: 4.98,
    reviewCount: 395,
    isFlagship: true,
    address: '경기도 남양주시 다산순환로 50 현대프리미엄아울렛 SPACE 1',
    searchKeywords: ['남돌비', '남양주', '스페이스원', '돌비시네마', '다산'],
  },
  'CGV|센텀시티': {
    spec: '영남권 최대 27m IMAX · ULTRA 4DX · 씨네드쉐프 · 템퍼시네마',
    screen: '27.3m x 14.4m (영남권 최대 스크린)',
    screenRatio: '1.90:1',
    sound: 'IMAX 12ch & 4DX 서라운드',
    bestSeat: 'H, I, J열 14~20번 중앙',
    bestSeatDetails: 'I열 17번 부근이 부산국제영화제 메인관 수준의 완성도 높은 시야와 음향을 제공합니다.',
    rating: 4.94,
    reviewCount: 260,
    isFlagship: true,
    address: '부산광역시 해운대구 센텀남대로 35 신세계백화점 센텀시티점 7층',
    searchKeywords: ['센텀', '센아맥', '해운대', '신세계센텀', '씨네드쉐프', '템퍼'],
  },
  'CGV|영등포': {
    spec: '세계 최대 ScreenX PLF · IMAX · 4DX · Dolby Atmos',
    screen: '25m 전면 + 좌우 실버 파노라마 스크린',
    screenRatio: '2.70:1 / 1.90:1',
    sound: 'Dolby Atmos & 3D 서라운드',
    bestSeat: 'F, G, H열 정중앙',
    bestSeatDetails: 'ScreenX 3면 전체를 고르게 담기 위해선 H열 14~18번 정중앙을 추천합니다.',
    rating: 4.86,
    reviewCount: 215,
    isFlagship: true,
    address: '서울특별시 영등포구 영중로 15 타임스퀘어 4층',
    searchKeywords: ['영등포', '타임스퀘어', '영등포타임스퀘어', '영스엑', '스엑', '돌비애트모스'],
  },
  'CGV|천호': {
    spec: '국내 2위급 초대형 IMAX 스크린 & ScreenX',
    screen: '24.7m x 18.7m (대형 아맥 스크린)',
    screenRatio: '1.90:1',
    sound: 'IMAX 12채널 사운드',
    bestSeat: 'I, J, K열 중앙',
    bestSeatDetails: '스크린이 매우 거대하여 J열 14~18번 중앙이 목 피로 없이 보기 좋습니다.',
    rating: 4.87,
    reviewCount: 175,
    isFlagship: true,
    address: '서울특별시 강동구 양재대로 1571 홈플러스 4층',
    searchKeywords: ['천아맥', '천호', '강동', '대형아맥'],
  },
  'CGV|왕십리': {
    spec: 'IMAX · ULTRA 4DX · Dolby Atmos · GOLD CLASS · 리빙룸',
    screen: '22.0m x 13.3m',
    screenRatio: '1.90:1',
    sound: 'IMAX & Dolby Atmos 사운드',
    bestSeat: 'H, I, J열 12~18번',
    bestSeatDetails: 'I열 15번이 시야각과 사운드가 완벽히 교차하는 황금 좌석입니다.',
    rating: 4.84,
    reviewCount: 185,
    isFlagship: true,
    address: '서울특별시 성동구 왕십리광장로 17 비트플렉스 5층',
    searchKeywords: ['왕아맥', '왕포디', '왕십리', '리빙룸', '골드클래스'],
  },
  '메가박스|수원스타필드': {
    spec: '최신 건축 음향 공법 Dolby Vision + Atmos (수돌비)',
    screen: '19.0m x 10.5m 최신형 돌비 스크린',
    screenRatio: '1.85:1',
    sound: '최신 돌비 애트모스 시스템',
    bestSeat: 'F, G, H열 10~14번 중앙',
    bestSeatDetails: '벽체 반사음이 적고 대사 명료도가 일품인 G열 중앙 추천.',
    rating: 4.92,
    reviewCount: 198,
    isFlagship: true,
    address: '경기도 수원시 장안구 수성로 175 스타필드 수원 7층',
    searchKeywords: ['수돌비', '수원스타필드', '스타필드수원', '돌비시네마'],
  },
  '메가박스|대전신세계아트앤사이언스': {
    spec: '중부권 대표 Dolby Cinema & 더 부티크 & 컴포트',
    screen: '18.5m x 10.2m',
    screenRatio: '1.85:1',
    sound: 'Dolby Atmos 3D 입체 음향',
    bestSeat: 'G, H, I열 10~15번 중앙',
    bestSeatDetails: '중부권 유일 돌비시네마로 H열 12번의 음압 타격감과 시야 일치감이 최고입니다.',
    rating: 4.93,
    reviewCount: 195,
    isFlagship: true,
    address: '대전광역시 유성구 엑스포로 1 대전신세계 Art & Science 6층',
    searchKeywords: ['대전돌비', '대전신세계', '돌비시네마', '유성'],
  },
  '메가박스|대구신세계': {
    spec: '영남권 대표 Dolby Cinema & 더 부티크',
    screen: '18.0m x 9.8m',
    screenRatio: '1.85:1',
    sound: 'Dolby Atmos 3D 서라운드',
    bestSeat: 'F, G, H열 9~14번',
    bestSeatDetails: 'G열 11, 12번이 화면 왜곡 없이 눈높이가 정중앙에 닿는 명당 자리입니다.',
    rating: 4.90,
    reviewCount: 215,
    isFlagship: true,
    address: '대구광역시 동구 동부로 149 신세계백화점 대구점 8층',
    searchKeywords: ['대구돌비', '대돌비', '대구신세계', '동대구역'],
  },
  '메가박스|송도': {
    spec: '인천 유일 Dolby Cinema · 르 리클라이너 · 컴포트',
    screen: '18.2m x 10.1m',
    screenRatio: '1.85:1',
    sound: 'Dolby Atmos 64ch',
    bestSeat: 'F, G, H열 10~15번 중앙',
    bestSeatDetails: 'G열 12, 13번에서 트루 블랙과 서라운드 애트모스를 최고로 만끽할 수 있습니다.',
    rating: 4.90,
    reviewCount: 145,
    address: '인천광역시 연수구 송도과학로16번길 33-4 트리플스트리트 D동',
    searchKeywords: ['송돌비', '송도', '트리플스트리트', '인천돌비'],
  },
  '메가박스|안성스타필드': {
    spec: 'Dolby Cinema & 메가박스 키즈',
    screen: '18.0m x 10.0m',
    screenRatio: '2.39:1 스코프',
    sound: 'Dolby Atmos 튜닝 오디오',
    bestSeat: 'F, G, H열 중앙',
    bestSeatDetails: 'G열 10~13번이 최적의 서라운드 효과를 보여줍니다.',
    rating: 4.89,
    reviewCount: 125,
    address: '경기도 안성시 공도읍 서동대로 3930-39 스타필드 안성 3층',
    searchKeywords: ['안돌비', '안성스타필드', '안성'],
  },
  '롯데시네마|수원': {
    spec: 'SUPER PLEX · SUPER MX4D · SUPER LED · 광음시네마 · 리클라이너',
    screen: '초대형 수퍼플렉스 & 4K LED 스크린',
    screenRatio: '2.39:1 시네마스코프',
    sound: 'Dolby Atmos 360 & 광음 서브우퍼',
    bestSeat: 'F, G, H열 중앙',
    bestSeatDetails: '다양한 차세대 특별관을 한곳에서 골라 볼 수 있는 경기 남부 롯시 플래그십.',
    rating: 4.86,
    reviewCount: 178,
    isFlagship: true,
    address: '경기도 수원시 팔달구 덕영대로 924 AK플라자 5층',
    searchKeywords: ['수원역', '수원롯시', '수퍼플렉스', '수퍼led', '컬러리움', 'mx4d', '광음'],
  },
  '롯데시네마|광복': {
    spec: 'SUPER PLEX · CHARLOTTE · cineCouple · 아르떼',
    screen: '26.0m x 12.5m (영남권 대형 수플)',
    screenRatio: '2.39:1 와이드',
    sound: 'Dolby Atmos 3D 공간 사운드',
    bestSeat: 'G, H, I열 중앙',
    bestSeatDetails: 'H열 중앙이 와이드 스크린 곡률 왜곡 없이 가장 안정적인 시야를 제공합니다.',
    rating: 4.80,
    reviewCount: 130,
    address: '부산광역시 중구 중앙대로 2 롯데백화점 아쿠아몰 7층~10층',
    searchKeywords: ['광복', '남포동', '부산수플', '샤롯데'],
  },
};

function buildBranchItem(entry: RawBranchEntry, index: number): TheaterItem {
  const key = `${entry.brand}|${entry.branch}`;
  const override = FLAGSHIP_OVERRIDES[key] || {};

  // Sort constituent formats by priority so primary format leads
  const sortedFormats = [...entry.formats].sort((a, b) => {
    const idxA = FORMAT_PRIORITY.indexOf(a);
    const idxB = FORMAT_PRIORITY.indexOf(b);
    return (idxA === -1 ? 999 : idxA) - (idxB === -1 ? 999 : idxB);
  });

  const primaryFormatKey = sortedFormats[0] || entry.formats[0];
  const primaryMeta = FORMAT_META[primaryFormatKey] || FORMAT_META['COMFORT'];

  // Collect all unique categories
  const categorySet = new Set<CategoryType>();
  const featureSet = new Set<string>();
  const keywordSet = new Set<string>([entry.branch, entry.brand, entry.region]);

  sortedFormats.forEach((fmt) => {
    const meta = FORMAT_META[fmt];
    if (meta) {
      categorySet.add(meta.category);
      meta.features.forEach((ft) => featureSet.add(ft));
      meta.keywords.forEach((kw) => keywordSet.add(kw));
    }
    keywordSet.add(fmt);
    // Cross-match hybrid formats cleanly
    if (fmt === 'ULTRA 4DX') {
      categorySet.add('화질/스크린');
      categorySet.add('체험/모션');
    }
    if (fmt === 'Dolby Cinema' || fmt === 'Dolby Vision + Atmos') {
      categorySet.add('화질/스크린');
      categorySet.add('사운드');
    }
    if (fmt === 'SUPER PLEX') {
      categorySet.add('화질/스크린');
      categorySet.add('사운드');
    }
    if (fmt === '광음LED') {
      categorySet.add('화질/스크린');
      categorySet.add('사운드');
    }
  });

  if (override.searchKeywords) {
    override.searchKeywords.forEach((kw) => keywordSet.add(kw));
  }

  const formatDisplay = sortedFormats.join(' · ') + (entry.note ? ` (${entry.note})` : '');
  const categories = Array.from(categorySet);
  const fullName = `${entry.brand} ${entry.branch}`;

  // Slight deterministic rating/review variance for natural sorting when multiple branches share a format
  const multiBonus = Math.min(0.08, (sortedFormats.length - 1) * 0.02);
  const computedRating = Number(Math.min(4.98, primaryMeta.baseRating + multiBonus).toFixed(2));
  const computedReviews = 45 + sortedFormats.length * 18 + ((index * 13) % 40);

  return {
    id: index + 1,
    region: entry.region,
    brand: entry.brand,
    name: fullName,
    format: formatDisplay,
    formats: sortedFormats,
    category: override.category || primaryMeta.category,
    categories: categories.length > 0 ? categories : [primaryMeta.category],
    spec:
      override.spec ||
      (sortedFormats.length > 1
        ? `${primaryMeta.specLabel} 포함 ${sortedFormats.length}개 특별관 운영`
        : primaryMeta.specLabel),
    screen: override.screen || primaryMeta.screen,
    screenRatio: override.screenRatio || primaryMeta.ratio,
    sound: override.sound || primaryMeta.sound,
    bestSeat: override.bestSeat || primaryMeta.bestSeat,
    bestSeatDetails: override.bestSeatDetails || primaryMeta.bestSeatDetails,
    rating: override.rating ?? computedRating,
    reviewCount: override.reviewCount ?? computedReviews,
    isFlagship: override.isFlagship ?? sortedFormats.length >= 4,
    address: override.address,
    features: override.features || Array.from(featureSet).slice(0, 5),
    searchKeywords: Array.from(keywordSet),
  };
}

// Sort so flagship/richest branches appear at top by default
const ORDERED_RAW_BRANCHES = [...RAW_BRANCHES].sort((a, b) => {
  const isFlagA = FLAGSHIP_OVERRIDES[`${a.brand}|${a.branch}`]?.isFlagship ? 1 : 0;
  const isFlagB = FLAGSHIP_OVERRIDES[`${b.brand}|${b.branch}`]?.isFlagship ? 1 : 0;
  if (isFlagA !== isFlagB) return isFlagB - isFlagA;
  return b.formats.length - a.formats.length;
});

export const nationwideTheaters: TheaterItem[] = ORDERED_RAW_BRANCHES.map((entry, idx) =>
  buildBranchItem(entry, idx)
);

// ==========================================
// 3. COMPARE DATA
// ==========================================
export const compareData: CompareCategory[] = [
  {
    id: 'sci-fi',
    title: 'SF / 우주 / 블록버스터 대작',
    badge: '대화면 & 명암비',
    icon: 'Rocket',
    desc: '광활한 성간 우주 배경, 거대한 우주선과 웅장한 사운드가 핵심인 대작 영화 (예: 인터스텔라, 듄, 아바타, 오펜하이머)',
    recommendedMovies: ['듄 파트 2', '인터스텔라 (재개봉)', '아바타: 물의 길', '오펜하이머'],
    formats: [
      {
        name: 'IMAX (용아맥 등)',
        brand: 'CGV',
        score: 9.9,
        pros: '압도적인 1.43:1 풀확장 화면비 및 최대 31m 대형 화면. 위아래로 천장까지 열리는 압도적 시각 쾌감.',
        cons: '사운드의 저음 타격감 대비 서라운드 분리도는 돌비 대비 살짝 투박함. 예매 피켓팅 난이도 최상.',
        bestFor: '우주/자연 풍광의 물리적 스케일에 온전히 압도되고 싶을 때 (무조건 1순위)',
        techPoints: ['1.43:1 화면비 최대 40% 추가 화면', '듀얼 4K 레이저 고광량', '12채널 웅장한 출력'],
      },
      {
        name: 'Dolby Cinema (남돌비/코돌비)',
        brand: '메가박스',
        score: 9.8,
        pros: '완벽한 0니트 블랙(암흑 우주 속 별빛 구현)과 정밀한 돌비 애트모스 3D 공간 사운드. 모래바람과 폭발음의 정밀도 최상.',
        cons: 'IMAX 대비 물리적 스크린 크기는 상대적으로 콤팩트함.',
        bestFor: '사운드 방향성과 시각적 명암 디테일을 온전히 누리고 싶을 때',
        techPoints: ['1,000,000:1 트루 블랙 HDR', '64개 오디오 오브젝트 추적', '완벽한 차음 설계'],
      },
      {
        name: 'SUPER PLEX (수플렉스)',
        brand: '롯데시네마',
        score: 9.3,
        pros: '34m 광활한 초대형 와이드 스크린과 리클라이너 소파 좌석의 최고급 안락함. 장시간 관람에도 피로도 없음.',
        cons: 'IMAX 전용비(1.43:1)가 아닌 일반 와이드(2.39:1) 비율.',
        bestFor: '가장 편안한 리클라이너 좌석에서 탁 트인 가로 대화면을 감상하고 싶을 때',
        techPoints: ['34m 울트라 와이드', '전 좌석 리클라이너', '돌비 애트모스 360'],
      },
    ],
  },
  {
    id: 'action',
    title: '질주 액션 / 항공전 / 재난 스펙터클',
    badge: '체감 & 모션',
    icon: 'Flame',
    desc: '전투기 도그파이트 비행, 카체이싱, 폭발과 모션 체감 효과가 핵심인 영화 (예: 탑건: 매버릭, 매드맥스, 분노의 질주)',
    recommendedMovies: ['탑건: 매버릭', '매드맥스: 퓨리오사', '미션 임파서블', '분노의 질주'],
    formats: [
      {
        name: 'ULTRA 4DX / 4DX (용포디)',
        brand: 'CGV',
        score: 9.8,
        pros: '비행 G포스 모션체어, 강한 맞바람, 번개 섬광, 타격 진동, 3면 파노라마 시야의 극한 테마파크 체감.',
        cons: '격렬한 모션으로 인해 팝콘/음료 섭취가 다소 어려우며 멀미에 민감한 관객은 주의 필요.',
        bestFor: '마치 전투기 조종석에 직접 앉아 롤러코스터를 타듯 영화에 동화되고 싶을 때',
        techPoints: ['21가지 환경 특수효과', '3면 ScreenX 시너지', '초정밀 틸팅/피칭'],
      },
      {
        name: 'Dolby Cinema',
        brand: '메가박스',
        score: 9.6,
        pros: '전투기 제트 엔진음의 묵직한 베이스와 총격 탄피가 바닥에 튀는 명확한 3D 사운드 궤적.',
        cons: '모션체어 효과는 제공되지 않음.',
        bestFor: '귀를 때리는 정밀한 폭발 사운드와 질감, 선명한 색채를 원할 때',
        techPoints: ['돌비 비전 고속 프레임', '객체 기반 폭발음 궤적', '흔들림 없는 집중'],
      },
      {
        name: 'IMAX',
        brand: 'CGV',
        score: 9.4,
        pros: '거대한 화면 가득 차오르는 속도감과 눈앞으로 쏟아지는 시각적 현장감.',
        cons: '앞열 관람 시 시야 추적으로 인한 약간의 목 피로감 발생 가능.',
        bestFor: '시야를 가득 채우는 박진감 넘치는 액션과 웅장한 음향',
        techPoints: ['고주사율 레이저 영상', '벽면 가득 채운 대형 화면', '12채널 고음압'],
      },
    ],
  },
  {
    id: 'music',
    title: '음악 영화 / 콘서트 실황 / 감성 뮤지컬',
    badge: '사운드 밸런스',
    icon: 'Music',
    desc: '보컬 숨소리, 악기 연주, 섬세한 멜로디와 감정선이 돋보이는 작품 (예: 라라랜드, 위키드, 보헤미안 랩소디, 아이유 콘서트)',
    recommendedMovies: ['위키드', '라라랜드', '보헤미안 랩소디', '임영웅/아이유 콘서트 실황'],
    formats: [
      {
        name: 'Dolby Cinema / Vision+Atmos',
        brand: '메가박스',
        score: 9.9,
        pros: '실제 콘서트장 맨 앞줄에 서 있는 듯한 완벽한 음원 분리도와 악기 질감. 보컬의 미세한 숨소리까지 입체 재현.',
        cons: '일반 상영관 대비 티켓 가격대가 다소 높음.',
        bestFor: '보컬의 떨림과 오케스트라 악기 하나하나의 공간 정위감을 음미할 때 (압도적 1위)',
        techPoints: ['Dolby Atmos 입체 음원 분리', '가장 깨끗한 대사 명료도', '돌비 비전 화려한 조명 연출'],
      },
      {
        name: '광음시네마 / 광음LED',
        brand: '롯데시네마',
        score: 9.4,
        pros: '대구경 서브우퍼 진동과 LED 고선명 화질로 콘서트장의 심장 뛰는 비트 음압 재현.',
        cons: '일부 지점은 화면 규격이 일반 상영관 수준.',
        bestFor: '풍성한 밴드 라이브 사운드와 가성비를 모두 챙기고 싶을 때',
        techPoints: ['커스텀 우퍼 특화', '광음LED 4K 화질 결합', '현장감 높은 베이스'],
      },
      {
        name: 'THE BOUTIQUE / CHARLOTTE',
        brand: '공통',
        score: 9.2,
        pros: '최고급 침대/리클라이너 좌석과 와인·음료를 곁들이는 프라이빗 힐링 관람 경험.',
        cons: '사운드 특화관은 아님.',
        bestFor: '연인과의 특별한 기념일 데이트나 가족과 안락하게 감상할 때',
        techPoints: ['프리미엄 웰컴 음료/다과', '독립된 좌석 배치', '프라이빗 라운지'],
      },
    ],
  },
  {
    id: 'horror',
    title: '공포 / 심리 스릴러 / 미스터리',
    badge: '공간 음향 & 암전',
    icon: 'Ghost',
    desc: '뒤에서 다가오는 발자국 소리, 숨막히는 암전과 서스펜스가 생명인 장르 (예: 콰이어트 플레이스, 유전, 곡성)',
    recommendedMovies: ['콰이어트 플레이스: 첫째 날', '에이리언: 로물루스', '유전', '파묘'],
    formats: [
      {
        name: 'Dolby Cinema',
        brand: '메가박스',
        score: 9.9,
        pros: '비상구 조명까지 정밀 제어된 완벽한 암전. 등 뒤와 천장에서 귓가로 파고드는 소름 돋는 공간 사운드.',
        cons: '공포감이 너무 극대화되어 심약자 관람 주의.',
        bestFor: '극한의 청각적 서스펜스와 어둠 속 점프스케어를 제대로 경험하고 싶을 때',
        techPoints: ['완벽한 블랙 표현 암전', '천장/후방 객체 기반 서라운드', '고밀도 흡음 벽체'],
      },
      {
        name: '4DX',
        brand: 'CGV',
        score: 9.2,
        pros: '괴물이 다가올 때 다리 쪽을 스치는 틱클러와 목덜미 에어샷, 등판 진동으로 심장 쫄깃한 충격 선사.',
        cons: '소리에만 오롯이 집중하기에는 움직임이 다소 방해될 수 있음.',
        bestFor: '귀신의 집 체험처럼 직접 만져지는 물리적 공포를 즐기는 관객',
        techPoints: ['레그 틱클러 & 넥 블로우', '백 쉐이커 진동', '안개 및 조명 효과'],
      },
    ],
  },
];

export const initialReviews: ReviewItem[] = [];
