export interface LatLngLiteral {
  lat: number;
  lng: number;
}

export interface KoreanLandmarkOption {
  label: string;
  sublabel: string;
  keywords: string[];
  location: LatLngLiteral;
}

export const KOREA_DEFAULT_CENTER: LatLngLiteral = { lat: 36.5, lng: 127.8 };

export const REGION_FALLBACK_COORDS: Record<string, LatLngLiteral> = {
  서울: { lat: 37.5665, lng: 126.978 },
  '경기/인천': { lat: 37.275, lng: 127.009 },
  '부산/경남': { lat: 35.1796, lng: 129.0756 },
  '대구/경북': { lat: 35.8714, lng: 128.6014 },
  '충청/대전': { lat: 36.3504, lng: 127.3845 },
  '호남/광주': { lat: 35.1595, lng: 126.8526 },
  '강원/제주': { lat: 37.8813, lng: 127.7299 },
};

export const KOREA_LANDMARK_COORDS: KoreanLandmarkOption[] = [
  { label: '강남역', sublabel: '서울특별시 강남구 강남대로 396', keywords: ['강남', '강남역', '역삼', '서초'], location: { lat: 37.4979, lng: 127.0276 } },
  { label: '홍대입구역', sublabel: '서울특별시 마포구 양화로 160', keywords: ['홍대', '홍대입구', '마포', '연남', '신촌'], location: { lat: 37.5572, lng: 126.9244 } },
  { label: '서울역', sublabel: '서울특별시 용산구 한강대로 405', keywords: ['서울역', '남대문', '중구'], location: { lat: 37.5547, lng: 126.9707 } },
  { label: '용산역 (아이파크몰)', sublabel: '서울특별시 용산구 한강대로23길 55', keywords: ['용산', '용산역', '아이파크몰'], location: { lat: 37.5299, lng: 126.9648 } },
  { label: '잠실역 (롯데월드몰)', sublabel: '서울특별시 송파구 올림픽로 300', keywords: ['잠실', '송파', '석촌', '롯데월드'], location: { lat: 37.5133, lng: 127.1001 } },
  { label: '삼성역 (코엑스)', sublabel: '서울특별시 강남구 봉은사로 524', keywords: ['코엑스', '삼성역', '대치'], location: { lat: 37.5116, lng: 127.0595 } },
  { label: '여의도역 (IFC/더현대)', sublabel: '서울특별시 영등포구 여의대로', keywords: ['여의도', 'ifc', '더현대'], location: { lat: 37.5216, lng: 126.9242 } },
  { label: '영등포역 (타임스퀘어)', sublabel: '서울특별시 영등포구 영중로 15', keywords: ['영등포', '타임스퀘어', '문래'], location: { lat: 37.5171, lng: 126.9032 } },
  { label: '왕십리역', sublabel: '서울특별시 성동구 왕십리광장로 17', keywords: ['왕십리', '성동', '한양대'], location: { lat: 37.5615, lng: 127.0377 } },
  { label: '건대입구역', sublabel: '서울특별시 광진구 아차산로 243', keywords: ['건대', '건대입구', '광진', '성수'], location: { lat: 37.5404, lng: 127.0692 } },
  { label: '광화문 / 종로', sublabel: '서울특별시 종로구 세종대로', keywords: ['광화문', '종로', '시청', '을지로'], location: { lat: 37.5704, lng: 126.9768 } },
  { label: '노원역', sublabel: '서울특별시 노원구 상계로', keywords: ['노원', '중계', '상계', '하계'], location: { lat: 37.6551, lng: 127.0613 } },
  { label: '목동역', sublabel: '서울특별시 양천구 목동로', keywords: ['목동', '양천', '오목교'], location: { lat: 37.5261, lng: 126.8644 } },
  { label: '천호역', sublabel: '서울특별시 강동구 천호대로', keywords: ['천호', '강동', '길동'], location: { lat: 37.5387, lng: 127.1235 } },
  { label: '수원역 / 화서 (스타필드)', sublabel: '경기도 수원시 팔달구·장안구', keywords: ['수원', '수원역', '광교', '영통', '북수원'], location: { lat: 37.2661, lng: 127.0014 } },
  { label: '판교역 (현대백화점)', sublabel: '경기도 성남시 분당구 판교역로', keywords: ['판교', '분당', '성남', '야탑', '서현'], location: { lat: 37.3948, lng: 127.1112 } },
  { label: '일산 (백석·정발산)', sublabel: '경기도 고양시 일산동구', keywords: ['일산', '고양', '화정', '킨텍스'], location: { lat: 37.6584, lng: 126.7704 } },
  { label: '부천역 / 중동', sublabel: '경기도 부천시 원미구', keywords: ['부천', '중동', '상동'], location: { lat: 37.4841, lng: 126.7828 } },
  { label: '안양 / 범계역', sublabel: '경기도 안양시 동안구', keywords: ['안양', '범계', '평촌', '산본'], location: { lat: 37.3898, lng: 126.9508 } },
  { label: '다산 / 남양주', sublabel: '경기도 남양주시 다산동', keywords: ['다산', '남양주', '구리', '별내'], location: { lat: 37.6248, lng: 127.1528 } },
  { label: '하남 (미사·스타필드)', sublabel: '경기도 하남시 미사대로', keywords: ['하남', '미사'], location: { lat: 37.5455, lng: 127.2237 } },
  { label: '용인 / 죽전 / 수지', sublabel: '경기도 용인시 수지구·기흥구', keywords: ['용인', '죽전', '수지', '기흥', '동백'], location: { lat: 37.3228, lng: 127.0956 } },
  { label: '동탄 / 화성', sublabel: '경기도 화성시 동탄대로', keywords: ['동탄', '화성', '오산'], location: { lat: 37.2007, lng: 127.0968 } },
  { label: '안성 / 평택', sublabel: '경기도 평택시·안성시', keywords: ['안성', '평택', '소사벌'], location: { lat: 36.9923, lng: 127.1129 } },
  { label: '의정부역', sublabel: '경기도 의정부시 평화로', keywords: ['의정부', '양주', '포천'], location: { lat: 37.7381, lng: 127.0459 } },
  { label: '인천 부평 / 구월동', sublabel: '인천광역시 남동구·부평구', keywords: ['인천', '부평', '구월', '계양', '주안'], location: { lat: 37.4494, lng: 126.7016 } },
  { label: '인천 송도 (트리플스트리트)', sublabel: '인천광역시 연수구 송도동', keywords: ['송도', '연수'], location: { lat: 37.3819, lng: 126.6569 } },
  { label: '춘천시', sublabel: '강원특별자치도 춘천시', keywords: ['춘천', '강원'], location: { lat: 37.8813, lng: 127.7299 } },
  { label: '원주시', sublabel: '강원특별자치도 원주시', keywords: ['원주'], location: { lat: 37.3422, lng: 127.9202 } },
  { label: '강릉시', sublabel: '강원특별자치도 강릉시', keywords: ['강릉', '속초'], location: { lat: 37.7519, lng: 128.8761 } },
  { label: '대전 (둔산·유성·신세계)', sublabel: '대전광역시 서구·유성구', keywords: ['대전', '둔산', '유성', '탄방', '충남대'], location: { lat: 36.3752, lng: 127.3818 } },
  { label: '세종시', sublabel: '세종특별자치시 나성동', keywords: ['세종', '조치원'], location: { lat: 36.4801, lng: 127.289 } },
  { label: '청주시', sublabel: '충청북도 청주시 상당구·흥덕구', keywords: ['청주', '충북', '오창'], location: { lat: 36.6424, lng: 127.489 } },
  { label: '천안 / 아산', sublabel: '충청남도 천안시·아산시', keywords: ['천안', '아산', '배방'], location: { lat: 36.8151, lng: 127.1139 } },
  { label: '대구 (동성로·신세계)', sublabel: '대구광역시 중구·동구', keywords: ['대구', '동성로', '반월당', '수성', '동대구'], location: { lat: 35.8778, lng: 128.6285 } },
  { label: '구미 / 포항 / 경주', sublabel: '경상북도 주요 거점', keywords: ['구미', '포항', '경주', '안동'], location: { lat: 36.019, lng: 129.3435 } },
  { label: '부산 서면', sublabel: '부산광역시 부산진구 중앙대로', keywords: ['부산', '서면', '부전'], location: { lat: 35.1578, lng: 129.06 } },
  { label: '부산 해운대 / 센텀시티', sublabel: '부산광역시 해운대구 센텀남대로 35', keywords: ['해운대', '센텀', '센텀시티', '광안리'], location: { lat: 35.1689, lng: 129.1296 } },
  { label: '부산 남포 / 광복', sublabel: '부산광역시 중구 중앙대로 2', keywords: ['남포', '광복', '자갈치'], location: { lat: 35.0985, lng: 129.0365 } },
  { label: '울산 (삼산동)', sublabel: '울산광역시 남구 삼산로', keywords: ['울산', '삼산'], location: { lat: 35.5384, lng: 129.3114 } },
  { label: '창원 / 김해 / 진주', sublabel: '경상남도 주요 거점', keywords: ['창원', '마산', '김해', '진주', '양산'], location: { lat: 35.228, lng: 128.6811 } },
  { label: '광주 (상무지구·충장로)', sublabel: '광주광역시 서구·동구', keywords: ['광주', '상무', '충장로', '수완', '전남'], location: { lat: 35.1532, lng: 126.8515 } },
  { label: '전주시', sublabel: '전북특별자치도 전주시 완산구·덕진구', keywords: ['전주', '익산', '군산', '전북'], location: { lat: 35.8242, lng: 127.148 } },
  { label: '제주시', sublabel: '제주특별자치도 제주시 노형동·연동', keywords: ['제주', '제주시', '서귀포'], location: { lat: 33.4996, lng: 126.5312 } },
];

export function findCityOrDistrictCoords(text: string): LatLngLiteral | null {
  const normalized = text.toLowerCase().trim();
  if (!normalized) return null;

  for (const lm of KOREA_LANDMARK_COORDS) {
    if (
      normalized.includes(lm.label.toLowerCase().replace(/역.*/, '')) ||
      lm.keywords.some((kw) => normalized.includes(kw.toLowerCase()))
    ) {
      return lm.location;
    }
  }
  return null;
}

export function buildGoogleMapsSearchUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function buildGoogleMapsDirectionsUrl(
  destName: string,
  dest: LatLngLiteral,
  origin?: LatLngLiteral | null,
  placeId?: string
): string {
  const params = new URLSearchParams({
    api: '1',
    destination: `${dest.lat},${dest.lng}`,
    travelmode: 'transit',
  });
  if (placeId) {
    params.set('destination_place_id', placeId);
  }
  if (origin) {
    params.set('origin', `${origin.lat},${origin.lng}`);
  }
  if (!placeId && destName) {
    params.set('destination', `${destName} ${dest.lat},${dest.lng}`);
  }
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}
