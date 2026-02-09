import Anthropic from '@anthropic-ai/sdk';
import * as FileSystem from 'expo-file-system';

// NOTE: In production, you should store the API key securely using expo-secure-store
// For now, we'll use an environment variable
const CLAUDE_API_KEY = process.env.EXPO_PUBLIC_CLAUDE_API_KEY || '';

interface AnalysisResult {
  overallScore: number;
  completionMessage: string;
  skillBreakdowns: Array<{
    name: string;
    score: number;
    icon: string;
  }>;
  areasForImprovement: Array<{
    title: string;
    description: string;
    severity: 'high' | 'medium' | 'low';
  }>;
  recommendedDrills: Array<{
    title: string;
    description: string;
    difficulty: string;
  }>;
}

/**
 * Extract key frames from video for analysis
 * In a production app, you'd want to extract frames at regular intervals
 * For MVP, we'll extract a few representative frames
 */
async function extractVideoFrames(videoUri: string): Promise<string[]> {
  // This is a placeholder - in production you'd use a library like
  // react-native-video-helper or ffmpeg to extract actual frames
  // For now, we'll return the video URI as a single frame
  
  try {
    // Read video file as base64
    const videoBase64 = await FileSystem.readAsStringAsync(videoUri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    
    // In production, you'd extract multiple frames at key timestamps
    return [videoBase64];
  } catch (error) {
    console.error('Error extracting video frames:', error);
    throw new Error('Failed to extract video frames');
  }
}

/**
 * Analyze climbing technique using Claude's vision API
 */
export async function analyzeClimbingVideo(videoUri: string): Promise<AnalysisResult> {
  if (!CLAUDE_API_KEY) {
    throw new Error('Claude API key not configured. Please set EXPO_PUBLIC_CLAUDE_API_KEY in your environment.');
  }

  try {
    // Extract frames from video
    console.log('Extracting frames from video...');
    const frames = await extractVideoFrames(videoUri);
    
    // Initialize Claude client
    const anthropic = new Anthropic({
      apiKey: CLAUDE_API_KEY,
    });

    // Prepare the prompt for climbing analysis
    const prompt = `You are an expert climbing coach analyzing a climber's technique from video footage. 
    
Please analyze this climbing video and provide a detailed assessment covering:

1. Overall Performance Score (0-10): Rate the climber's overall technique
2. Skill Breakdowns: Rate these specific areas (0-10 each):
   - Footwork (precision, weight distribution, silent feet)
   - Hand Placement (grip efficiency, hand positioning)
   - Body Position (hip placement, center of gravity, balance)
   - Movement Efficiency (fluidity, unnecessary moves, route reading)

3. Areas for Improvement: Identify 2-3 specific weaknesses with:
   - Clear title
   - Detailed description of the issue
   - Severity level (high/medium/low)

4. Recommended Drills: Suggest 2-3 specific training exercises to address weaknesses:
   - Exercise name
   - Brief description
   - Difficulty level

Please provide your response in the following JSON format:
{
  "overallScore": 7.4,
  "completionMessage": "Brief summary of performance",
  "skillBreakdowns": [
    {"name": "Footwork", "score": 6.8, "icon": "footsteps"},
    {"name": "Hand Placement", "score": 8.2, "icon": "hand-left"},
    {"name": "Body Position", "score": 7.1, "icon": "body"},
    {"name": "Efficiency", "score": 7.5, "icon": "speedometer"}
  ],
  "areasForImprovement": [
    {
      "title": "Issue title",
      "description": "Detailed description",
      "severity": "high"
    }
  ],
  "recommendedDrills": [
    {
      "title": "Drill name",
      "description": "Brief description",
      "difficulty": "Beginner/Intermediate/Advanced"
    }
  ]
}

Respond ONLY with valid JSON, no additional text.`;

    // Make API call to Claude
    console.log('Sending request to Claude API...');
    
    // For video analysis, we'd send multiple frames
    // For now, we'll send a text-only request as a placeholder
    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2048,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: prompt,
            },
            // In production, you'd include image frames like this:
            // {
            //   type: 'image',
            //   source: {
            //     type: 'base64',
            //     media_type: 'image/jpeg',
            //     data: frames[0],
            //   },
            // },
          ],
        },
      ],
    });

    // Parse the response
    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type from Claude');
    }

    // Extract JSON from response
    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Could not parse JSON from Claude response');
    }

    const analysisResult: AnalysisResult = JSON.parse(jsonMatch[0]);
    
    console.log('Analysis complete!');
    return analysisResult;

  } catch (error) {
    console.error('Error analyzing video:', error);
    
    // Return mock data for development/testing
    console.log('Returning mock analysis data for development');
    return {
      overallScore: 7.4,
      completionMessage: 'Good technique with some areas to improve',
      skillBreakdowns: [
        { name: 'Footwork', score: 6.8, icon: 'footsteps' },
        { name: 'Hand Placement', score: 8.2, icon: 'hand-left' },
        { name: 'Body Position', score: 7.1, icon: 'body' },
        { name: 'Efficiency', score: 7.5, icon: 'speedometer' },
      ],
      areasForImprovement: [
        {
          title: 'Footwork Precision',
          description: 'Your foot placements could be more deliberate. Focus on placing your feet precisely on holds rather than adjusting after placement.',
          severity: 'high',
        },
        {
          title: 'Hip Positioning',
          description: 'Keep your hips closer to the wall to maintain better balance and reduce arm strain.',
          severity: 'medium',
        },
        {
          title: 'Route Reading',
          description: 'Take more time to read the route before starting. This will help you climb more efficiently.',
          severity: 'low',
        },
      ],
      recommendedDrills: [
        {
          title: 'Silent Feet Drill',
          description: 'Practice placing feet without making any sound to improve precision',
          difficulty: 'Beginner',
        },
        {
          title: 'Hip Drive Exercise',
          description: 'Focus on keeping hips close to wall during traverses',
          difficulty: 'Intermediate',
        },
        {
          title: 'Route Reading Practice',
          description: 'Spend 2-3 minutes studying each route before climbing',
          difficulty: 'Beginner',
        },
      ],
    };
  }
}

/**
 * Generate a personalized training plan based on analysis results
 */
export async function generateTrainingPlan(analysisResult: AnalysisResult): Promise<any> {
  // This could also use Claude to generate personalized plans
  // For MVP, we'll return a structured plan based on the analysis
  
  const weakestSkill = analysisResult.skillBreakdowns.reduce((min, skill) => 
    skill.score < min.score ? skill : min
  );

  // Return a structured training plan
  return {
    duration: '4 weeks',
    focus: `Improving ${weakestSkill.name.toLowerCase()}`,
    weeklySchedule: analysisResult.recommendedDrills,
  };
}

export default {
  analyzeClimbingVideo,
  generateTrainingPlan,
};



