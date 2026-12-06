import type { Assembly } from '../types';

export const assemblies: Assembly[] = [
  {
    id: 'cg6300',
    name: 'CG6300 개념 모델',
    parentId: null,
    confidence: 'inferred',
    description: '공개 외관과 기능 설명을 바탕으로 구성한 비제작용 시각화 모델',
  },
  {
    id: 'enclosure',
    name: '외장 캐비닛',
    parentId: 'cg6300',
    confidence: 'confirmed',
    description: '공식 제품 사진에서 확인되는 흰색·회색 다중 캐비닛 외관',
  },
  {
    id: 'foup-bank',
    name: '3-FOUP 오토로더',
    parentId: 'cg6300',
    confidence: 'confirmed',
    description: '공식 사양의 300 mm, 3-FOUP 랜덤 액세스 구성',
  },
  {
    id: 'transfer',
    name: '웨이퍼 이송부',
    parentId: 'cg6300',
    confidence: 'inferred',
    description: '고속 스테이지·이송 시스템 기능만 확인됨. 형상과 경로는 개념 표현',
  },
  {
    id: 'measurement',
    name: '측정 챔버',
    parentId: 'cg6300',
    confidence: 'inferred',
    description: '전자광학계와 측정 스테이지의 개념적 공간 구획',
  },
  {
    id: 'electron-column',
    name: '전자 컬럼',
    parentId: 'measurement',
    confidence: 'confirmed',
    description: 'SE/BSE 선택 기능이 공개 확인됨. 치수·내부 구성은 미확인',
  },
  {
    id: 'wafer',
    name: '300 mm 웨이퍼',
    parentId: 'transfer',
    confidence: 'confirmed',
    description: '공식 사양의 Φ300 mm 웨이퍼를 상대 스케일로 표현',
  },
];

export const confidenceLabel = {
  confirmed: '확인',
  inferred: '추정',
  unverified: '미확인',
} as const;
