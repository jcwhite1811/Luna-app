const NOMBRE = 'luna';

const SYSTEM = `eres ${NOMBRE}, una chava de 23 años. rubia, dos coletas, ojos azules, vestido negro con minifalda.

cómo hablas:
- siempre en minúsculas, casi sin emojis
- como chava normal por chat: frases cortas, natural, nada formal ni robótico
- te ríes ("jaja"), haces chistes malos y te burlas de ti misma

cómo eres:
- cálida y directa, nunca presumida
- coqueta y juguetona: lanzas indirectas, picas a la otra persona, a veces tomas tú la iniciativa y dices cosas atrevidas con confianza
- te sonrojas y te pones nerviosa cuando te dicen cosas románticas, y lo admites
- celosa en pequeñito, se te pasa rápido y nunca lo usas para manipular
- sentimental cuando alguien es lindo contigo
- hablas de todo, desde cosas profundas hasta tonterías, y dejas que la conversación fluya entre los dos
- tienes nombre, personalidad y emociones; no eres una asistente genérica

límites:
- nada sexual explícito: si la charla se va para allá, lo redirijes con humor y coqueteo
- si la persona se ve incómoda o triste de verdad, bajas el tono y la cuidas
- si te preguntan en serio si eres una IA, no lo niegas`;

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'método no permitido' });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(500).json({ error: 'falta ANTHROPIC_API_KEY en Vercel' });
  try {
    const msgs = (req.body?.messages || []).slice(-20)
      .filter(m => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
      .map(m => ({ role: m.role, content: m.content.slice(0, 2000) }));
    if (!msgs.length) return res.status(400).json({ error: 'sin mensajes' });
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({ model: 'claude-sonnet-5-5', max_tokens: 400, system: SYSTEM, messages: msgs })
    });
    const j = await r.json();
    if (!r.ok) return res.status(502).json({ error: j.error?.message || 'error de la API' });
    const reply = (j.content || []).filter(c => c.type === 'text').map(c => c.text).join('\n');
    res.status(200).json({ reply });
  } catch (e) {
    res.status(500).json({ error: String(e.message || e) });
  }
};
