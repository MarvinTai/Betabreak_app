import { GoogleGenerativeAI } from '@google/generative-ai';

// Get API key from config
import API_CONFIG from '@/config/api';

// Import climbing knowledge base
import { CLIMBING_KNOWLEDGE_BASE } from '@/constants/knowledgebase';

// Import frame extraction service
import { extractVideoFrames } from './pose-detection';

interface ClimbingAnalysis {
  overallScore: number;
  completionMessage: string;
  skillBreakdowns: Array<{
    name: string;
    score: number;
    icon: string;
  }>;
  strengths: Array<{
    title: string;
    description: string;
  }>;
  areasForImprovement: Array<{
    title: string;
    description: string;
    severity: 'high' | 'medium' | 'low';
  }>;
}

/**
 * Create enhanced climbing analysis prompt with expert knowledge base for visual analysis
 */
function createEnhancedClimbingAnalysisPrompt(): string {
  const prompt = `

${CLIMBING_KNOWLEDGE_BASE}

Using the above expert climbing technique principles as INTERNAL REFERENCE, analyze this climbing video VISUALLY with SPECIFIC, ACTIONABLE feedback that sounds like a real climbing coach with DEEP technical analysis.

COACHING VOICE GUIDELINES:

1. **Use climbing terminology when appropriate:**
   - DO use terms like: smearing, flagging, heel hook, toe hook, drop knee, layback, gaston, crimp, sloper, undercling, backstep
   - DO use technique names when they're the clearest way to explain something
   - DON'T use overly academic terms like "triangle base" or "direction of pull" - explain the concept naturally instead

2. **Include SPECIFIC measurements and angles to show depth of analysis:**

✅ EXCELLENT examples (detailed, technical):
- "At 0:15, your heel is only about 20 degrees below horizontal - drop it another 30-40 degrees and smear with more surface area on that volume to increase friction"
- "At 0:23, your hips are 8-10 inches away from the wall. Twist your left hip in so it's within 2-3 inches - this will shift your weight onto your feet"
- "At 0:34, your left knee is bent at roughly 90 degrees. Straighten it to maybe 150-160 degrees on that toe hook so you can properly weight it"
- "At 0:42, your right foot is positioned about 6 inches too low on the hold - move it up so your toe is on the power point, not your midsole"
- "At 0:18, excellent! Your heel dropped from about 30 degrees to nearly parallel with the ground, maximizing rubber contact for that smear"
- "At 0:28, your left arm is bent at roughly 110 degrees, costing you energy. Straighten it to 170+ degrees to hang on your skeleton"

✅ GOOD examples (specific technique):
- "At 0:15, drop your heel and smear with more surface area on that volume - you're trying to edge on it which is why your foot keeps slipping"
- "At 0:23, flag your right leg out to the left to counterbalance when you reach for that blue hold - right now your hips are swinging out"
- "At 0:34, your left foot slipped because you're using your midsole. Get your toe on the power point of the shoe so you can rotate your heel around"

❌ BAD examples (too generic):
- "Throughout the climb, work on footwork"
- "Your body positioning could be better"
- "Try to be more efficient"

3. **Reference biomechanics, angles, distances, and body measurements:**
   - Explain WHY with specifics: "your hips are 12 inches from the wall - get them within 3-4 inches to reduce arm strain"
   - Mention angles: "your knee angle is too acute at ~80 degrees, extend to 120+ degrees"
   - Talk about distances: "your foot is 4 inches too high/low on the hold"
   - Reference body position numerically: "rotate your shoulders 45 degrees toward the hold"

4. **Name specific techniques and explain precisely how to adjust:**
   - Instead of "use your foot better" → "drop your heel 30-40 degrees and smear with your heel nearly touching the wall"
   - Instead of "position your body differently" → "drop knee here - bring your left knee to about 90 degrees and twist your hip 6 inches closer to the wall"
   - Instead of "straighten your leg" → "your leg is at roughly 100 degrees, extend it to 160+ degrees to properly weight that toe hook"

CRITICAL REQUIREMENTS:

- Analyze the video frames VISUALLY to observe body positioning, technique, and movement
- Reference SPECIFIC moves with timestamps or hold colors/descriptions
- Include MEASUREMENTS: angles (degrees), distances (inches/cm), body positions based on visual observation
- Use actual climbing technique names when they apply
- Explain biomechanics with numerical precision when possible
- NEVER give generic advice - every point must reference ONE specific moment with specific measurements
- Show you're analyzing frame-by-frame with detailed observations

For each piece of feedback, use this format:

- **Strength:** "At [timestamp/hold], [specific technique with measurements]. This worked because [biomechanical reason with specifics]."
- **Weakness:** "At [timestamp/hold], [specific issue with measurements]. Try [specific technique with precise adjustment - angles/distances] because [why it works]."

SCORING (0-10 Beta Score):

Evaluate based on visual observation of:
- Hip-to-wall distance (estimate in inches when possible)
- Foot placement precision (power point vs midsole, heel angles)
- Body angles (arm extension, leg extension, knee angles)
- Use of advanced techniques (flagging, heel hooks, twisting)
- Movement efficiency and energy conservation

Return your analysis in this EXACT JSON format (no markdown, just raw JSON):

{
  "overallScore": 7.5,
  "completionMessage": "Brief technical summary with a specific highlight",
  "skillBreakdowns": [
    {
      "name": "Footwork",
      "score": 7.2,
      "icon": "footsteps"
    },
    {
      "name": "Hand Placement",
      "score": 8.0,
      "icon": "hand-left"
    },
    {
      "name": "Body Position",
      "score": 7.5,
      "icon": "body"
    },
    {
      "name": "Efficiency",
      "score": 7.8,
      "icon": "speedometer"
    }
  ],
  "strengths": [
    {
      "title": "Short descriptive title",
      "description": "At [timestamp], [specific technique with measurements]. This worked because [biomechanical reason with specifics]."
    },
    {
      "title": "Another strength",
      "description": "At [timestamp], [specific observation with angles/distances]. [Why it was effective with technical detail]."
    }
  ],
  "areasForImprovement": [
    {
      "title": "Short descriptive title",
      "description": "At [timestamp], [specific issue with measurements]. Try [specific technique with precise adjustment - angles/distances] because [why it works].",
      "severity": "high"
    },
    {
      "title": "Another improvement",
      "description": "At [timestamp], [observation with measurements]. [Specific technical fix with angles/distances] to [benefit].",
      "severity": "medium"
    }
  ]
}

Provide 2-3 specific strengths and 2-3 specific weaknesses, each tied to ONE specific move with MEASUREMENTS.

Be technical, be precise, measure angles and distances visually, coach like an expert analyst.

USE TECHNIQUE NAMES. INCLUDE MEASUREMENTS. EXPLAIN BIOMECHANICS. NO GENERIC ADVICE.

Return ONLY the JSON object, no additional text or markdown.
`;

  return prompt;
}

/**
 * Main function to analyze climbing video using Gemini Vision
 */
export async function analyzeClimbingVideo(
  videoUri: string,
  startTime: number = 0,
  endTime?: number,
  onProgress?: (status: string, progress: number) => void
): Promise<ClimbingAnalysis> {
  try {
    console.log('\n========================================');
    console.log('🧗 CLIMBING VIDEO ANALYSIS (VISUAL ANALYSIS MODE)');
    console.log('========================================\n');
    console.log('ℹ️  Using visual analysis mode (pose detection unavailable)');

    // STEP 1: Extract frames from video
    if (onProgress) onProgress('Extracting video frames...', 0.1);
    console.log('[Step 1/3] Extracting video frames...');

    const targetFps = 1; // 1 frame per second
    const frames = await extractVideoFrames(
      videoUri,
      startTime,
      endTime,
      targetFps,
      (current, total) => {
        const progress = 0.1 + (current / total) * 0.4; // 10-50%
        if (onProgress) {
          onProgress(`Extracting frames (${current}/${total})...`, progress);
        }
      }
    );

    console.log(`✓ Extracted ${frames.length} frames\n`);

    // STEP 2: Send to Gemini API for visual analysis
    if (onProgress) onProgress('Analyzing with AI...', 0.55);
    console.log('[Step 2/3] Sending to Gemini API for visual analysis...');

    // Check API key
    if (!API_CONFIG.GEMINI_API_KEY || API_CONFIG.GEMINI_API_KEY === 'your-api-key-here') {
      throw new Error(
        'Gemini API key not configured. Please add your API key in config/api.ts'
      );
    }

    // Initialize Gemini API
    const genAI = new GoogleGenerativeAI(API_CONFIG.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
      model: 'gemini-3-flash-preview',
    });

    // Create enhanced prompt for visual analysis
    const prompt = createEnhancedClimbingAnalysisPrompt();

    // Prepare image parts for Gemini
    const imageParts = frames.map((frame) => ({
      inlineData: {
        data: frame.base64,
        mimeType: 'image/jpeg',
      },
    }));

    console.log(`✓ Prepared ${imageParts.length} frames for visual analysis`);
    console.log('✓ Sending analysis request to Gemini...');

    // Generate analysis
    if (onProgress) onProgress('AI is analyzing your climb...', 0.7);
    const result = await model.generateContent([prompt, ...imageParts]);
    const response = await result.response;
    const text = response.text();

    console.log('✓ Received response from Gemini\n');
    console.log('Raw Response:\n', text.substring(0, 200) + '...\n');

    // STEP 3: Parse and validate the response
    if (onProgress) onProgress('Processing results...', 0.9);
    console.log('[Step 3/3] Parsing AI response...');
    let analysis: ClimbingAnalysis;

    // Try to extract JSON from response (handle markdown code blocks)
    let jsonText = text.trim();

    // Remove markdown code blocks if present
    if (jsonText.startsWith('```json')) {
      jsonText = jsonText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    } else if (jsonText.startsWith('```')) {
      jsonText = jsonText.replace(/```\n?/g, '').trim();
    }

    try {
      analysis = JSON.parse(jsonText);

      // Validate the response structure
      if (
        !analysis.overallScore ||
        !analysis.completionMessage ||
        !analysis.skillBreakdowns ||
        !analysis.strengths ||
        !analysis.areasForImprovement
      ) {
        throw new Error('Invalid analysis structure');
      }

      console.log('✓ Analysis parsed successfully');
      console.log(`  Overall Score: ${analysis.overallScore}/10`);
      console.log(`  Skill Breakdowns: ${analysis.skillBreakdowns.length}`);
      console.log(`  Strengths: ${analysis.strengths.length}`);
      console.log(`  Areas for Improvement: ${analysis.areasForImprovement.length}`);
    } catch (parseError) {
      console.error('Failed to parse Gemini response:', parseError);
      console.error('Response text:', text);
      throw new Error('Failed to parse AI analysis. Please try again.');
    }

    if (onProgress) onProgress('Analysis complete!', 1.0);

    console.log('\n========================================');
    console.log('✓ ANALYSIS COMPLETE');
    console.log('✓ Visual analysis mode used');
    console.log('========================================\n');

    return analysis;
  } catch (error: any) {
    console.error('\n========================================');
    console.error('❌ ANALYSIS ERROR');
    console.error('========================================');
    console.error('Error:', error);
    console.error('========================================\n');

    throw error;
  }
}
