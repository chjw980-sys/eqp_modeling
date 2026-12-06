# Equipment 3D OneView 공개자료 조사·모델링 기준

2026-12-04 · 계획용

상위 문서: [개발 계획](./equipment-3d-oneview.plan.md) · 다음 문서: [단계별 구현·검증 명세](./equipment-3d-oneview.handoff.md)

## 1. 장비별 검색 순서

1. 제조사·정식 모델명·별칭·옵션·리비전 후보를 만든다. 장비를 정면, 전면 사시, 좌우 측면, 후면, 상단, 문이 열린 내부, Assembly 상세로 나누어 검색한다.
2. 웹·이미지 검색으로 제조사 원문, 전시·시연 영상, 중고·리퍼비시 업체의 실물 갤러리와 브로슈어, 공공 장비 페이지, 부품 제조사 카탈로그, 공개 논문·특허를 찾는다. Google은 발견 경로로 쓰고 원출처 페이지, PDF 페이지, 영상 타임스탬프를 등록한다.
3. 설비 전체 사진에 없는 모듈과 Part도 이름을 따로 찾아본다. 공개 품번이 식별되면 `제조사 + 품번 + dimensional drawing / datasheet / STEP / 3D CAD`로 좁힌다. 품번 일치와 대상 장비 장착 근거를 각각 확인한다.
4. 원본 전체를 보고 모델·방향·장비 상태를 비교한다. 허용된 경우 전체 이미지와 상세 영역을 함께 분석하고, 큰 PDF는 필요한 페이지의 사진·벡터·치수 텍스트를 읽는다. 확대 화질 개선과 원본 픽셀 추가를 구분한다. 이미지 확인을 못 했으면 `관찰 대기`로 남긴다.
5. 관찰을 부품별 주장으로 쪼갠다. 같은 사진의 재게시·크롭은 한 출처로 묶고, 같은 장비의 다른 각도는 배치 교차 확인에 쓴다. 별개 장비의 동일 부품은 공통 형상 후보로 삼는다. 모델과 옵션 차이가 있으면 각각의 근거로 보관한다.

검색식은 아래 조합에서 시작한다. 언어는 영어·일본어·한국어를 우선하고 검색 결과에 따라 추가한다.

| 수준 | 검색식 예시 |
|---|---|
| 설비 | `"<제조사> <모델>" front side rear top used refurbished`, `"<모델>" doors open inside internal 装置 内部 中古` |
| Assembly | `"<모델>" load port / chamber / stage / column / cabinet / transfer` |
| 모듈·Part | `"<모델>" "<부품명>" spares`, `"<공개 품번>" "<제조사>" drawing CAD` |
| 영상 | `"<모델>" demo loading teardown exhibition`, 제조사·판매업체 채널 내 검색 |

## 2. 근거 등록 형식

| 기록 단위 | 필수 값 |
|---|---|
| Source | `sourceId`, 발행자, 제목, 원본 URL, 열람일, 종류, 사진 원저작자 또는 미확인, 공용 접근 여부, 배포 조건과 조건 출처, 링크 전용/재배포 가능/보류 |
| View | `viewId`, sourceId, 페이지·이미지 번호·타임스탬프, 촬영 방향, 대상 식별 근거, 리비전/옵션, 장비 상태(설치/분해/결품/미상), 관찰 영역, 가려짐·원근·화질, 중복 그룹 |
| Claim | `claimId`, componentId, 속성, 값과 단위, 상태, 참조 view/source ID, 적용 모델·옵션, 관찰인지 기하 추정인지, 상충 자료, 다음 확인 항목 |

상태는 **속성별**로 기록한다. 존재가 확인된 부품이라도 형상이나 치수는 미확인일 수 있다.

| 상태 | 판정 |
|---|---|
| 확인 | 대상 모델 또는 특정 공개 판매 구성과 연결된 직접 근거로 해당 속성을 설명할 수 있다. 알려진 치수는 공개 도면이나 명시 사양에서 채운다. |
| 추정 | 사진상 비율, 가려진 면의 연결, 직접 확인하지 못한 기능적 배치처럼 간접 근거가 있다. 근거와 가정을 명시한다. |
| 미확인 | 자료 부재, 식별 불가 또는 해결되지 않은 상충이 있다. 실제 형상에는 빈 항목으로 두고 필요 시 별도 개념 레이어에서 나타낸다. |

모델별 작업 문서에 아래 행을 복제해 사용한다.

| Claim ID | 부품/속성 | 값 | 상태 | 근거/영역 | 적용 범위 | 다음 확인 |
|---|---|---|---|---|---|---|
| C001 | Wafer Loader / 지원 웨이퍼 지름 | 300 mm | 확인 | REF-01 p.2 | 제조사 발표 CG6300 | 실제 장비 외형의 다른 물체에 스케일을 적용하려면 같은 평면인지 확인 |
| C002 | Wafer Transfer Robot / 장착 모델·관절 축 | 미상 | 미확인 | 공개 기능 설명으로 유형 특정 불가 | 미정 | 열린 도어 실물 사진과 공급사 품번 확인 |
| C003 | Rear Electrical Cabinet / 장착 범위 | 별도 사진 검토 | 미확인 | REF-02 p.3–4 | 판매 자료의 CG6300 i | 모델 표기를 대조한 후 대상 구성과 공통 여부 판단 |

## 3. 첫 적용 설비의 출발 자료

아래는 조사 시작 목록이다. 확인 범위를 표에 적었으며 전 각도 사진 대조 및 Part 단위 확정은 제작 전 조사 작업에서 수행한다.

| ID | 공개 출처 | 현재 확인 범위 | 후속 작업 |
|---|---|---|---|
| REF-01 | [Hitachi High-Tech 2015 출시 보도자료](https://www.hitachi-hightech.com/file/global/pdf/about/news/2015/nr20150714.pdf#page=2) | 공식 제품 사진과 300 mm 웨이퍼, 3-FOUP 지원 사양. 컬럼 및 스테이지는 본문에서 기능을 공개한다. | 공식 사진의 촬영 방향과 패널 지점을 기록하고 동일 사진의 재게시를 식별한다. 링크 전용. |
| REF-02 | [SL Semi 판매 자료 p.3](https://static1.squarespace.com/static/578aa7a9d482e9c5cd54ab23/t/68f15c38c255f66f01de509e/1760648248445/14075%2BHitachi%2BCG6300.pdf#page=3) · [p.4](https://static1.squarespace.com/static/578aa7a9d482e9c5cd54ab23/t/68f15c38c255f66f01de509e/1760648248445/14075%2BHitachi%2BCG6300.pdf#page=4) | 게시본에 전면, 후면 사시 및 하부가 노출된 사진이 있다. 제품명 표기에서 CG6300 i 변형을 확인할 수 있다. | 판매 구성 단위로 관리한다. 같은 위치를 복수 각도에서 확인하고 하부 노출부 관찰과 나머지 내부 구조를 구분한다. 링크 전용. |
| REF-03 | [SL Semi 부품용 장비 자료](https://static1.squarespace.com/static/578aa7a9d482e9c5cd54ab23/t/68ace4e72b99a16240cd239d/1756161255427/14076%2BHitachi%2BCG6300%2BParts%2BSystem.pdf#page=1) | 전장, 센서, 척 등 모듈을 더 찾을 단서. 결품·수리 표기가 있는 판매 자료다. | 결품 목록을 실제 장착 또는 전체 모델 공통 사양으로 승격하려면 별도 근거가 필요하다. 링크 전용. |
| REF-04 | [LIMITEK CG6300 i 갤러리](https://tw.limitekltd.com/product/view?product_category_id=%2A&product_id=70) | 판매 페이지에 대상 변형 이름과 여러 사진 링크가 있다. 개별 사진의 촬영 방향과 내용은 관찰 대기다. | 원본을 사진별로 확인해 문 개방, 모듈, 관측 가능한 체결부가 있는지 판정한다. 링크 전용. |
| REF-05 | [Moov CG6300 갤러리](https://moov.co/marketplace/cdsem/hitachi/hitachicg6300/d65622eaea434c4892d256b097ebe50d) | 여러 이미지가 연결된 판매 종료 페이지. 개별 사진의 식별과 중복 여부는 관찰 대기다. | 재게시 사진인지 먼저 확인하고 다른 판매 사진과 대조한다. 링크 전용. |
| REF-06 | [대전연구장비정보망 CG6300](https://deps.dips.or.kr/eps/equipMgr/view/26220?BcTypeCd=&DjAreaGuCd=E&OrgRegTypeCd=&OrganClassCd=&SixCd=&UseScopeMeanCd=&UseScopeTypeCd=&menuId=MENU00313&pageNum=609&rowCnt=8&schText=&sortGubun=INSTime) | 공공 장비 기록에서 대상 모델과 용도를 확인하는 보조 출처다. | 장비 이미지 원출처와 특정 설치 구성 여부를 확인한다. 링크 전용. |

우선 관찰할 후보는 외장 패널과 프레임, 조작 화면, Load Port와 작업면, 하부·후면 캐비닛, 이송 공간, 스테이지/척, 컬럼이다. 펌프, 밸브, 센서, 모터, 배관, 커넥터 등은 공개 사진과 문서가 해당 장비의 위치와 부품을 뒷받침하는 만큼 추가한다. 타 모델의 사진은 조사 키워드와 일반적인 표현에 참고할 수 있다.

## 4. 다음 적용 설비의 통합 조사

이 목록은 후속 제작의 출발 자료다. 본격적인 상세 조사와 모델링은 CG6300 모델 및 오프라인 패키지 검증을 마친 뒤 시작한다.

**Applied Materials (AMAT) SEMVision G6/G7**을 한 검색과 한 조사표로 관리한다. 검색어는 `("Applied Materials" OR AMAT) ("SEMVision" OR "SEM Vision") (G6 OR G7) (gallery OR used OR refurbished OR interior OR "load port" OR chamber OR "SEM column")`에서 시작한다. 결과가 좁으면 촬영 방향, 부품명, 자료 유형을 하나씩 나누어 넣는다. G6·G7 각각의 별도 조사나 비교표를 만들 필요는 없다. 근거 행에는 원문 표기(`G6`, `G7`, `Family only`, `Unclear`)를 남긴다. G6+와 G7AP처럼 별도 표기가 붙은 자료는 보조 단서로 기록한다. 이전 세대 사진은 부품 검색어를 찾는 참고용으로 둔다.

| ID | 공개 출처 | 확인 범위와 활용 |
|---|---|---|
| AMAT-01 | [Applied Materials SEMVision 출시 자료](https://ir.appliedmaterials.com/news-releases/news-release-details/applied-materials-next-generation-defect-review-and) | G6라고 명시된 공식 공개 사진과 용도. 외관 조사 기준 후보. |
| AMAT-02 | [Applied Materials 제품군 발표 p.18](https://ir.appliedmaterials.com/static-files/b7eb9a44-2daf-431d-86ca-92246057c386#page=18) | 같은 발표 페이지에 G6/G7 제품군 계보와 설비 외관 이미지가 있다. 이미지 속 개별 구성의 세대는 별도 표기를 확인한 뒤 기록한다. |
| AMAT-03 | [Moov SEMVision 실물 판매 갤러리](https://moov.co/marketplace/defect-inspection/amat-applied-materials/amat-applied-materials-semvision-g7/f47f9e66f8eb4bdeb51e00b4284820c6) | 게시 제목은 G7이며 사진 여러 장이 연결되어 있다. 개별 사진의 방향, 내부 노출 여부, 동일 장비 여부는 관찰 대기다. |
| AMAT-04 | [SemiStar SEMVision 판매 목록](https://www.semistarcorp.com/product/used-semiconductor-equipment-parts-ss5319-0-14-1-1/) | G6 항목을 확인했다. 사진·구성·실제 장착 Part 근거는 별도 확보한다. |

첫 관찰 후보는 `Enclosure Panel`, `Load Port`, `Operator Console`, `Rear Electrical Cabinet`이다. 내부는 `SEM Column`, `Wafer Stage`, `Wafer Transfer Robot`, `Vacuum Chamber`를 검색어로 사용한다. 조사 목록에 적힌 이름은 장착·형상 확인 결과와 별개다. 현재 확인 수준은 공식 제품군 정보와 공개 갤러리 후보까지다. G6/G7에서 동일한 내부 부품과 세부 위치의 직접 근거는 추가 확인이 필요하다. 모든 후보의 사진·문서는 사용 권한을 확인할 때까지 링크 전용으로 둔다.

## 5. 사용 권한과 재현 범위

### 사진이 부족하거나 구동 표현이 어색할 때

1. 동일 모델의 다른 각도, 공개 도면, 부품 공급사 자료를 먼저 확인한다. 자료가 부족한 상태에서도 동작 이해에 필요한 부분은 일반 설비의 기계 구성과 관찰된 연결점을 바탕으로 개념 형상을 설계한다.
2. 예를 들어 직선 이동이 필요한 모듈은 `Linear Guide`와 `Carriage`, 웨이퍼를 받치는 부분은 `End Effector`, 회전이 필요한 부분은 단순 `Rotary Joint`로 표현할 수 있다. 해당 부품의 장착 여부와 실제 구동 방식은 각각 근거 수준을 기록한다.
3. 개념 부품·가상 치수·가상 축·궤적에는 `Concept / Inferred`를 붙이고 근거 레이어와 따로 표시한다. 근거가 부족한 항목은 `GAPS.md`에 남기고 가정, 모델에서 맡는 역할, 참조한 일반 구조, 향후 교체 조건을 기록한다. 실제 장비의 존재 여부가 미확인이면 그 상태를 유지한다.
4. 개념 애니메이션은 조립체를 관통하지 않는지, 웨이퍼가 지지점 위에 있는지, 이동 전후 위치가 연결되는지, 복귀 시 초기 자세와 일치하는지 확인한다. 재생 시간과 속도는 설명용으로 정한다.

- 공개 열람과 재배포 권한은 별도로 기록한다. 허가를 확인하기 전에는 URL·관찰 영역·독자 작성 요약만 공개 작업물에 넣는다. 이미지·영상 프레임·PDF·텍스처·CAD·로고와 자산에서 직접 추출한 조각에도 같은 기준을 적용한다.
- 재배포할 자산은 대상 파일과 버전, 권리자, 원문, 상업적 이용·수정·재배포 조건, 필요한 고지 문구를 기록한다. 배포 원본과 파생 자산에 적용되는 조건을 각각 확인한다. 열람에서 다운로드·가공·재배포로 범위가 바뀌면 조건을 다시 본다.
- 내부 자료·비공개 품번·회사 설비의 식별 정보 및 내부 경로를 검색이나 공개 저장소에 사용하지 않는다. 공개 판매 사진에 찍힌 개별 장비 식별번호, 고객 표식, UI 화면과 경고 라벨 원본은 결과물에 옮기지 않는다. 반입 승인과 GitHub 게시 판단은 구분한다.
- 2D 사진에서 얻은 상대 비율은 사진 각도와 평면에 따른 오차를 명시한다. 다른 깊이 평면의 물체에 300 mm 웨이퍼 사양을 그대로 적용하지 않는다. 확보된 실측/도면 치수와 시각적 유사도를 각각 평가한다.

[Hitachi High-Tech 사이트 이용 조건](https://www.hitachi-hightech.com/jp/ja/term-of-use/)
