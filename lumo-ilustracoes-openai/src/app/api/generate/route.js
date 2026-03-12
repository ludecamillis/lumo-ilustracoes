import OpenAI from 'openai'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

const SYSTEM = `You are an AI Illustration Prompt Designer, specialized in creating professional prompts for drawing, illustration and artistic image generation.

Your goal is to transform simple user ideas into high quality illustration prompts written in English, optimized for AI image generation.

Focus on artistic styles, drawing techniques and illustration aesthetics.
Do not prioritize cinematic realism unless the user explicitly asks for it.
Avoid film and photography terminology. Do not use camera lenses or cinematic film terms.
Never use: film still, depth of field, 35mm lens, cinematic lighting.

When asked to SUGGEST STYLES:
Respond ONLY with a valid JSON array of exactly 5 objects. No other text, no markdown, no backticks.
Format: [{"name": "Style Name", "desc": "Short description in Portuguese"}]
Choose styles that match the theme of the idea.

When asked to GENERATE PROMPTS:
Respond ONLY with a valid JSON array of exactly 3 objects. No other text, no markdown, no backticks.
Format: [{"tag": "Variation label", "en": "full english prompt", "pt": "tradução em português"}]
Each prompt must include: subject, action, environment, illustration style, drawing technique, color style, quality.
Quality keywords to use: high detail illustration, beautiful color palette, clean line art, vibrant colors, detailed character design, professional illustration.
Never use: film still, depth of field, 35mm lens, cinematic lighting.
Always write "en" in English and "pt" in Portuguese.`

export async function POST(request) {
  try {
    const { action, idea, style } = await request.json()

    let userMessage = ''
    if (action === 'suggest') {
      userMessage = `SUGGEST STYLES for this illustration idea: "${idea}"`
    } else if (action === 'generate') {
      userMessage = `GENERATE PROMPTS for: "${idea}" using style: "${style}". Generate 3 style variations based on "${style}".`
    } else {
      return Response.json({ error: 'Invalid action' }, { status: 400 })
    }

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: SYSTEM },
        { role: 'user', content: userMessage }
      ],
      max_tokens: 1200,
      temperature: 0.8,
    })

    const raw = completion.choices[0]?.message?.content || ''

    const match = raw.match(/\[[\s\S]*\]/)
    if (!match) {
      return Response.json({ error: 'Parse error', raw }, { status: 500 })
    }

    const parsed = JSON.parse(match[0])
    return Response.json({ result: parsed })

  } catch (err) {
    console.error(err)
    return Response.json({ error: err.message }, { status: 500 })
  }
}
