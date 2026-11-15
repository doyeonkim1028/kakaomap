// 서울시 버스 API(http 전용)를 서버에서 대신 호출해 https로 돌려주는 공통 로직.
// 서비스키는 환경변수 BUS_API_KEY에서 읽어 브라우저에 노출되지 않는다.
const API = 'http://ws.bus.go.kr/api/rest/stationinfo';

// 허용하는 기능과 파라미터만 중계 (아무 요청이나 대신 보내는 프록시가 되지 않도록)
const OPS = {
  getStationByUid: ['arsId'],
  getStationByName: ['stSrch'],
};

export async function busProxy(query) {
  const key = process.env.BUS_API_KEY;
  if (!key) return { status: 500, body: { message: '서버에 BUS_API_KEY 환경변수가 설정되지 않았어요.' } };

  const op = query.op;
  if (!OPS[op]) return { status: 400, body: { message: '지원하지 않는 요청이에요.' } };

  const params = new URLSearchParams({ resultType: 'json' });
  for (const name of OPS[op]) {
    const v = query[name];
    if (!v || String(v).length > 50) return { status: 400, body: { message: `${name} 값이 필요해요.` } };
    params.set(name, String(v));
  }
  // Encoding 키(이미 % 인코딩됨)는 그대로, Decoding 키는 인코딩해서 사용
  const k = key.includes('%') ? key : encodeURIComponent(key);

  try {
    const res = await fetch(`${API}/${op}?serviceKey=${k}&${params}`);
    const text = await res.text();
    let body;
    try { body = JSON.parse(text); } catch { body = { message: text.slice(0, 200) }; }
    return { status: res.status, body };
  } catch (e) {
    return { status: 502, body: { message: `버스 API 연결 실패: ${e.message}` } };
  }
}
