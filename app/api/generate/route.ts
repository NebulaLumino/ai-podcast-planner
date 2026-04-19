import { NextRequest, NextResponse } from 'next/server';

let _client: any = null;
async function getClient() {
  if (!_client) {
    const { default: OpenAI } = await import('openai');
    _client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY, baseURL: 'https://api.deepseek.com/v1' });
  }
  return _client;
}

export async function POST(req: NextRequest) {
  try {
    const { topic, episodeType, targetAudience, episodeLength } = await req.json();
    const client = await getClient();

    const prompt = `You are an expert podcast producer and content strategist. Create a comprehensive podcast episode plan for:

**Episode Topic:** ${topic || 'General podcast topic'}
**Episode Type:** ${episodeType || 'Solo episode'}
**Target Audience:** ${targetAudience || 'General listeners'}
**Target Length:** ${episodeLength || '30-45 minutes'}

Provide a complete podcast production package:

## EPISODE TITLE
Create 3-5 compelling episode title options (SEO-optimized, click-worthy)

## EPISODE DESCRIPTION (150-250 words)
A compelling description for Apple Podcasts, Spotify, and your website

## DETAILED OUTLINE / RUNNING ORDER
Break down the episode into timed segments:
- **Cold Open** (30-60 sec) — Hook that makes listeners stay
- **Intro/Pre-roll** (30-45 sec) — Host intro, episode preview
- **Segment 1: Background/Context** (~X min) — What listeners need to know
- **Segment 2: Core Content** (~X min) — Main topic deep-dive
- **Segment 3: Expert Insight / Interview** (~X min) — Key takeaways or guest perspective
- **Segment 4: Actionable Takeaways** (~X min) — What listeners can do with this info
- **Mid-roll Ad Break** (60 sec) — Placeholder for sponsor read
- **Listener Q&A / Bonus Segment** (~X min)
- **Outro** (30-60 sec) — Summary, preview next episode, call to action

For each segment include:
- Exact talking points (bullet format)
- Key statistics, quotes, or stories to mention
- Transition phrases to connect segments

## GUEST PREPARATION BRIEF (if interview)
- 5 key questions with follow-up prompts
- Hot-button topics to explore
- Bio/introduction paragraph

## SHOW NOTES TEMPLATE
- Timestamp-linked chapter markers
- Key links, resources, and books mentioned
- Social media clips to extract
- Hashtag suggestions (5-10)
- Episode transcript structure

## PROMOTION PLAN
- 3 teaser posts (social media)
- 1 long-form article repurposing idea
- Email newsletter snippet

Make content engaging, structured, and podcast-ready.`;

    const completion = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
    });

    return NextResponse.json({ result: completion.choices[0].message.content });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
