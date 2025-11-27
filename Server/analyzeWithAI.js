require('dotenv').config();
const { OpenAI } = require('openai');
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const model = process.env.OPENAI_MODEL;

const analysisPrompt = (resumeText) => `
Analyze the following resume and return JSON with:
- ats_score
- recommended_job_roles
- missing_sections
- grammar_issues
- strengths
- weaknesses
- hard_skills
- soft_skills
- improvements
- summary

Resume:
"""${resumeText}"""
`;

async function analyzeResumeWithAI(resumeText) {
    const response = await openai.responses.create({
        model: model,
        input: analysisPrompt(resumeText),
        max_tokens: 700
    });

    // extract text
    let text = "";
    if (response.output && response.output.length > 0) {
        text = response.output.map(o => o.content).flat().map(c => typeof c === 'string' ? c : c.text || "").join("");
    } else if (response.output_text) text = response.output_text;

    try {
        const firstBrace = text.indexOf('{');
        const lastBrace = text.lastIndexOf('}');
        const jsonText = firstBrace !== -1 && lastBrace !== -1 ? text.slice(firstBrace, lastBrace + 1) : text;
        return JSON.parse(jsonText);
    } catch (err) {
        return { error: "Failed to parse AI response", raw: text };
    }
}

module.exports = { analyzeResumeWithAI };
