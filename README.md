# 이수교 · 502번 실시간 도착

서울시 버스도착정보 API로 이수교 정류장(22225)에 오는 502번 버스의 도착 시간을 보여줘요.
30초마다 새로 받아오고, 그 사이에는 초 단위로 카운트다운해요.

서비스키는 서버(`/api/bus`)에서만 쓰고 브라우저나 GitHub에는 올라가지 않아요.

## 키 넣기

공공데이터포털(data.go.kr)에서 **서울특별시_정류소정보조회 서비스**를 활용신청한 뒤 받은 일반 인증키를 사용해요.

| 실행 위치 | 키를 넣는 곳 |
|---|---|
| 내 PC | `.env.example`을 복사해 `.env`로 만들고 `BUS_API_KEY=` 뒤에 키 입력 |
| Vercel | 프로젝트 → Settings → Environment Variables → `BUS_API_KEY` 추가 (Production 체크) 후 Redeploy |

`.env`는 `.gitignore`에 들어 있어서 커밋되지 않아요.

## 내 PC에서 실행

Node.js 18 이상이 필요해요.

```bash
npm start
```

터미널에 나온 주소(보통 http://localhost:3000)를 열면 돼요. 3000번이 사용 중이면 3001번처럼 다음 빈 포트를 자동으로 써요. `index.html`을 더블클릭해서 열면 동작하지 않아요.

## Vercel 배포

1. GitHub 저장소를 Vercel에 연결해요. 프레임워크는 Other, 빌드 설정은 비워 둬요.
2. 위 표대로 `BUS_API_KEY` 환경변수를 넣어요.
3. push하면 자동으로 배포돼요. 환경변수를 바꾼 뒤에는 Redeploy를 눌러야 반영돼요.

## 파일 구성

| 파일 | 역할 |
|---|---|
| `index.html` | 화면. `/api/bus`로 도착 정보를 받아와요 |
| `api/bus.js` | Vercel 서버 함수 (`/api/bus`) |
| `server.js` | 내 PC용 서버. 화면과 `/api/bus`를 같이 띄워요 |
| `lib/bus.js` | 버스 API 호출 공통 로직. 키는 환경변수, 없으면 `.env`에서 읽어요 |
| `.env.example` | `.env` 견본 (키 없음) |
