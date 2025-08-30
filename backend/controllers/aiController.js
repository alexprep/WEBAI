// backend/controllers/aiController.js
const axios = require('axios');

// Generate website content using AI
exports.generateWebsite = async (req, res) => {
  try {
    const { prompt } = req.body;
    const userId = req.user;

    if (!prompt) {
      return res.status(400).json({ message: 'Prompt is required' });
    }

    // Fetch user and check credits
    const User = require('../models/User');
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Determine credit cost based on prompt length
    const creditCost = prompt.length > 200 ? 25 : 10;

    if (user.credits < creditCost) {
      return res.status(403).json({ message: 'Insufficient credits. Please buy credits to continue.' });
    }

    // Deduct credits
    user.credits -= creditCost;
    await user.save();

    // Try to use OpenRouter API first
    let htmlContent;

    if (process.env.OPENROUTER_API_KEY) {
      htmlContent = await generateWithOpenRouter(prompt);
    } else if (process.env.GEMINI_API_KEY) {
      htmlContent = await generateWithGemini(prompt);
    } else {
      // Fallback to a simple template if no API keys are available
      htmlContent = generateFallbackTemplate(prompt);
    }

    res.status(200).json({
      success: true,
      content: htmlContent,
      creditsLeft: user.credits,
    });
  } catch (error) {
    console.error('Error generating website:', error);
    res.status(500).json({ message: 'Failed to generate website' });
  }
};

// Generate with OpenRouter API
const generateWithOpenRouter = async (prompt) => {
  try {
    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'openai/gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are an expert web developer. Generate complete, modern, and responsive HTML code based on the user prompt. Include inline CSS for styling. Make it visually appealing with good color schemes and typography. Do not include any explanations or markdown code blocks, just return the raw HTML code.',
          },
          {
            role: 'user',
            content: `Create a complete website based on this description: ${prompt}`,
          },
        ],
        temperature: 0.7,
        max_tokens: 4000,
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );
    
    // Extract HTML content from response
    let htmlContent = response.data.choices[0].message.content;
    
    // Clean up any markdown code block formatting if present
    htmlContent = htmlContent.replace(/```html\n?/g, '').replace(/```/g, '').trim();
    
    return htmlContent;
  } catch (error) {
    console.error('OpenRouter API error:', error.response?.data || error.message);
    throw error;
  }
};

// Generate with Gemini API
const generateWithGemini = async (prompt) => {
  try {
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [
              {
                text: `You are an expert web developer. Generate complete, modern, and responsive HTML code based on the user prompt. Include inline CSS for styling. Make it visually appealing with good color schemes and typography. Do not include any explanations or markdown code blocks, just return the raw HTML code.\n\nCreate a complete website based on this description: ${prompt}`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 4000,
        },
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
    
    // Extract HTML content from response
    let htmlContent = response.data.candidates[0].content.parts[0].text;
    
    // Clean up any markdown code block formatting if present
    htmlContent = htmlContent.replace(/```html\n?/g, '').replace(/```/g, '').trim();
    
    return htmlContent;
  } catch (error) {
    console.error('Gemini API error:', error.response?.data || error.message);
    throw error;
  }
};

// Fallback template if no AI APIs are available
const generateFallbackTemplate = (prompt) => {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Generated Website</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      background-color: #f0f4f8;
      color: #333;
      margin: 0;
      padding: 0;
    }
    header {
      background-color: #4a90e2;
      color: white;
      padding: 20px;
      text-align: center;
    }
    main {
      padding: 40px 20px;
      max-width: 800px;
      margin: 0 auto;
    }
    h1 {
      font-size: 2.5rem;
      margin-bottom: 20px;
    }
    p {
      font-size: 1.2rem;
      line-height: 1.6;
    }
    footer {
      background-color: #4a90e2;
      color: white;
      text-align: center;
      padding: 10px;
      position: fixed;
      bottom: 0;
      width: 100%;
    }
  </style>
</head>
<body>
  <header>
    <h1>Generated Website</h1>
  </header>
  <main>
    <p>This website was generated based on your prompt:</p>
    <blockquote>${prompt}</blockquote>
    <p>Since no AI API keys are configured, this is a fallback static page.</p>
  </main>
  <footer>
    &copy; 2023 AI Website Builder
  </footer>
</body>
</html>`;
};

// Fix website error using AI
exports.fixError = async (req, res) => {
  try {
    const { htmlContent, element, errorDescription } = req.body;
    
    if (!htmlContent || !element || !errorDescription) {
      return res.status(400).json({ 
        message: 'HTML content, element, and error description are required' 
      });
    }
    
    // Try to use OpenRouter API first
    let fixedContent;
    
    if (process.env.OPENROUTER_API_KEY) {
      fixedContent = await fixWithOpenRouter(htmlContent, element, errorDescription);
    } else if (process.env.GEMINI_API_KEY) {
      fixedContent = await fixWithGemini(htmlContent, element, errorDescription);
    } else {
      // Fallback: return original content
      fixedContent = htmlContent;
    }
    
    res.status(200).json({
      success: true,
      content: fixedContent,
    });
  } catch (error) {
    console.error('Error fixing website:', error);
    res.status(500).json({ message: 'Failed to fix website error' });
  }
};

// Fix with OpenRouter API
const fixWithOpenRouter = async (htmlContent, element, errorDescription) => {
  try {
    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'openai/gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are an expert web developer. Fix the issue described by the user in the provided HTML code. Return the complete fixed HTML code. Do not include any explanations or markdown code blocks, just return the raw HTML code.',
          },
          {
            role: 'user',
            content: `Here is the HTML code:\n\n${htmlContent}\n\nHere is the element that has an issue:\n\n${element}\n\nHere is a description of the issue:\n\n${errorDescription}`,
          },
        ],
        temperature: 0.3,
        max_tokens: 4000,
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );
    
    // Extract HTML content from response
    let fixedHtmlContent = response.data.choices[0].message.content;
    
    // Clean up any markdown code block formatting if present
    fixedHtmlContent = fixedHtmlContent.replace(/```html\n?/g, '').replace(/```/g, '').trim();
    
    return fixedHtmlContent;
  } catch (error) {
    console.error('OpenRouter API error:', error.response?.data || error.message);
    throw error;
  }
};

// Fix with Gemini API
const fixWithGemini = async (htmlContent, element, errorDescription) => {
  try {
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [
              {
                text: `You are an expert web developer. Fix the issue described by the user in the provided HTML code. Return the complete fixed HTML code. Do not include any explanations or markdown code blocks, just return the raw HTML code.\n\nHere is the HTML code:\n\n${htmlContent}\n\nHere is the element that has an issue:\n\n${element}\n\nHere is a description of the issue:\n\n${errorDescription}`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.3,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 4000,
        },
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
    
    // Extract HTML content from response
    let fixedHtmlContent = response.data.candidates[0].content.parts[0].text;
    
    // Clean up any markdown code block formatting if present
    fixedHtmlContent = fixedHtmlContent.replace(/```html\n?/g, '').replace(/```/g, '').trim();
    
    return fixedHtmlContent;
  } catch (error) {
    console.error('Gemini API error:', error.response?.data || error.message);
    throw error;
  }
};

// Generate image using AI
exports.generateImage = async (req, res) => {
  try {
    const { prompt } = req.body;
    
    if (!prompt) {
      return res.status(400).json({ message: 'Prompt is required' });
    }
    
    // Check if user has enough credits
    const User = require('../models/User');
    const user = await User.findById(req.user);
    if (user.credits < 1) {
      return res.status(403).json({ message: 'Not enough credits' });
    }
    
    // Try to use Stable Diffusion API first
    let imageUrl;
    
    if (process.env.STABILITY_API_KEY) {
      imageUrl = await generateWithStability(prompt);
    } else if (process.env.FLUX_API_KEY) {
      imageUrl = await generateWithFlux(prompt);
    } else {
      // Fallback to a placeholder image
      imageUrl = 'https://via.placeholder.com/1024x1024?text=Generated+Image';
    }
    
    // Deduct one credit from user
    user.credits -= 1;
    await user.save();
    
    res.status(200).json({
      success: true,
      imageUrl,
      credits: user.credits,
    });
  } catch (error) {
    console.error('Error generating image:', error);
    res.status(500).json({ message: 'Failed to generate image' });
  }
};

// Generate with Stability AI (Stable Diffusion)
const generateWithStability = async (prompt) => {
  try {
    const FormData = require('form-data');
    const formData = new FormData();
    formData.append('text_prompts[0][text]', prompt);
    formData.append('text_prompts[0][weight]', '1');
    formData.append('cfg_scale', '7');
    formData.append('height', '1024');
    formData.append('width', '1024');
    formData.append('samples', '1');
    formData.append('steps', '30');
    
    const response = await axios.post(
      'https://api.stability.ai/v1/generation/stable-diffusion-xl-1024-v1-0/text-to-image',
      formData,
      {
        headers: {
          ...formData.getHeaders(),
          'Authorization': `Bearer ${process.env.STABILITY_API_KEY}`,
          'Accept': 'application/json',
        },
      }
    );
    
    // In a real implementation, you would upload this to a cloud storage service
    // and return the URL of the uploaded image
    // For now, we'll just return a placeholder
    return 'https://via.placeholder.com/1024x1024?text=Generated+Image';
  } catch (error) {
    console.error('Stability API error:', error.response?.data || error.message);
    throw error;
  }
};

// Generate with Flux API
const generateWithFlux = async (prompt) => {
  try {
    const response = await axios.post(
      'https://api.flux.ai/v1/images/generations',
      {
        prompt,
        n: 1,
        size: '1024x1024',
        response_format: 'url',
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.FLUX_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );
    
    return response.data.data[0].url;
  } catch (error) {
    console.error('Flux API error:', error.response?.data || error.message);
    throw error;
  }
};