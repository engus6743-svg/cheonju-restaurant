# 🍽️ 청주 착한가격 맛집 - AI 추천 서비스

청주시 착한가격업소의 AI 기반 개인맞춤형 추천 서비스입니다.

## ✨ 주요 기능

- 🤖 **AI 기반 추천**: Claude API를 활용한 자연어 질문 기반 맛집 추천
- 🔍 **필터 검색**: 구, 음식 종류, 가격대별 필터 검색
- 📍 **위치 정보**: 주소, 전화번호, 대표메뉴 등 상세 정보 제공
- 💾 **로컬 저장**: API 키를 브라우저 로컬 스토리지에 안전하게 저장

## 🚀 배포 (Vercel)

### 1단계: 준비
```bash
git init
git add .
git commit -m "Initial commit"
```

### 2단계: GitHub에 푸시
```bash
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/cheonju-restaurant.git
git push -u origin main
```

### 3단계: Vercel에서 배포
1. [Vercel](https://vercel.com) 방문
2. "Sign Up" → "Continue with GitHub"
3. GitHub 인증
4. "Create" → "Git Repository" 선택
5. 배포 완료! 자동으로 배포됩니다

## 📦 설치 및 개발

### 필수 요구사항
- Node.js 16+
- npm 또는 yarn

### 설치
```bash
npm install
```

### 개발 서버 실행
```bash
npm run dev
```

### 프로덕션 빌드
```bash
npm run build
```

## 🔐 API 키 설정

AI 기반 추천을 사용하려면 Claude API 키가 필요합니다:

1. [Anthropic Console](https://console.anthropic.com/account/keys)에서 API 키 발급
2. 애플리케이션에서 "🔧 API 키 설정" 클릭
3. API 키 입력 후 "저장" 클릭

## 🛠️ 기술 스택

- **Frontend**: React 18
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Build**: Vite
- **AI API**: Claude (Anthropic)
- **Deployment**: Vercel

## 📊 데이터

- 청주시 4개 구 (상당구, 서원구, 흥덕구, 청원구)
- 200+ 착한가격업소
- 한식, 중식, 일식, 카페 등 다양한 카테고리

## 📝 라이선스

MIT

## 👨‍💼 개발자

engus6743-svg
