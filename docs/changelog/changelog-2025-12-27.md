# Changelog 2025-12-27

## vue-grab v0.0.2 - Production Viability Improvements

### Performance
- `core.ts`: handleMouseMove에 RAF 디바운싱 추가 (60fps 성능 보장)
- `core.ts`: destroy() 시 RAF 정리 로직 추가

### Detection Strategy
- `detector.ts`: 다중 감지 전략 구현
  - `vue-internal`: Vue 내부 속성 (__vueParentComponent) - 개발 모드 전용
  - `devtools-hook`: Vue DevTools 전역 훅 사용
  - `data-attributes`: Vue scoped style data-v-* 속성 감지
  - `none`: Vue 미감지
- `detector.ts`: `getDetectionCapabilities()`, `getCurrentStrategy()`, `resetDetectionCache()` 함수 추가
- `detector.ts`: `isVueDetected()` 함수가 감지 전략 기반으로 동작하도록 개선

### Validation
- `core.ts`: `validateOptions()` 함수 추가
  - activationKey 유효성 검증 ('c', 'g', 'x' 중 하나)
  - theme.hue 유효성 검증 (0-360 범위)
  - 잘못된 값에 대한 경고 메시지 출력

### Dev Mode Detection
- `index.ts`: `isDevMode()` 함수로 다중 레이어 개발 모드 감지
  - NODE_ENV 확인
  - Vue dev mode 플래그 확인
  - Vue DevTools 확인
- `index.ts`: 프로덕션 모드 시 비활성화 및 안내 메시지 출력
- `index.ts`: 감지 전략에 따른 초기화 로그 개선

### Types
- `types.ts`: `DetectionStrategy` 타입 추가
- `types.ts`: `DetectionCapabilities` 인터페이스 추가

### Files Modified
- `packages/vue-grab/src/core.ts`
- `packages/vue-grab/src/detector.ts`
- `packages/vue-grab/src/index.ts`
- `packages/vue-grab/src/types.ts`
