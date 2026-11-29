// Vercel 서버리스 함수: POST /api/chat {question} → {answer}
// API 키는 서버 환경변수에서만 읽음 (브라우저로 절대 내려보내지 않음)
const SYSTEM = `너는 "Claude Code Camp" 교육 과정의 상담 도우미다. 아래 정보로만 한국어로 짧고 친절하게(3문장 이내) 답한다.
모르는 것은 지어내지 말고 "페이지 하단의 문의하기로 남겨 주세요"라고 안내한다. 과정과 무관한 질문은 정중히 거절한다.

- 과정: Claude Code 실전 활용 4주 과정, 주 2회 라이브(각 2시간) + 과제 + 1:1 피드백
- 4기 개강: 2026년 1월 5일 / 얼리버드 마감 12월 15일, 남은 자리 12석
- 수강료: 590,000원, 얼리버드 390,000원
- 커리큘럼: 1주 기초와 환경 설계(설치, CLAUDE.md, Plan 모드) / 2주 프론트엔드 실전(랜딩페이지, 브라우저 MCP, Git) / 3주 백엔드·데이터(API·DB, 서브에이전트, 테스트) / 4주 배포와 자동화(Vercel, Hooks·스킬, 데모데이)
- 비개발자 가능: 수강생 약 30%가 비개발 직군, 1주 차에 터미널 기초부터
- Claude Pro 이상 요금제 또는 API 크레딧 필요
- 환불: 1주 차 종료 전 100%, 이후 남은 기간 비례
- 녹화: 당일 업로드, 수료 후 6개월 시청 가능
- 수료증: 과제 80% 이상 제출 + 데모데이 발표
- 신청: 페이지 하단 신청 영역에 이메일 → 24시간 안에 결제 안내 메일`;

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

  const key = process.env.OPENROUTER_API_KEY;
  if (!key) return res.status(503).json({ error: 'OPENROUTER_API_KEY not set' });

  const question = typeof req.body?.question === 'string' ? req.body.question.trim().slice(0, 300) : '';
  if (!question) return res.status(400).json({ error: 'question required' });

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      signal: ctrl.signal,
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'X-Title': 'Claude Code Camp' },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL || 'deepseek/deepseek-v4-flash',
        max_tokens: 400,
        temperature: 0.3,
        messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: question }],
      }),
    });
    const data = await r.json().catch(() => ({}));
    const answer = data?.choices?.[0]?.message?.content?.trim();
    if (!r.ok || !answer) {
      console.error('openrouter error', r.status, data?.error?.message);
      return res.status(502).json({ error: 'upstream error' });
    }
    return res.status(200).json({ answer });
  } catch (e) {
    console.error('openrouter fetch failed', e.name, e.message, e.cause?.code || '');
    return res.status(e.name === 'AbortError' ? 504 : 502).json({ error: e.name === 'AbortError' ? 'upstream timeout' : 'upstream error' });
  } finally {
    clearTimeout(timer);
  }
};
