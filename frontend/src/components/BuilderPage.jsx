// frontend/src/components/BuilderPage.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { aiAPI, websiteAPI } from '../services/api';
import './BuilderPage.css';

const BuilderPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState('');
  const [htmlContent, setHtmlContent] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedElement, setSelectedElement] = useState(null);
  const [errorDescription, setErrorDescription] = useState('');
  const [showErrorFixer, setShowErrorFixer] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState('');
  const [editElementId, setEditElementId] = useState(null);
  const [websiteName, setWebsiteName] = useState('');
  const [isPublished, setIsPublished] = useState(false);
  
  const previewRef = useRef(null);

  useEffect(() => {
    if (id) {
      // Fetch existing website
      const fetchWebsite = async () => {
        setIsGenerating(true);
        
        try {
          const response = await websiteAPI.getWebsite(id);
          const website = response.data.website;
          
          setPrompt(website.prompt);
          setHtmlContent(website.content);
          setWebsiteName(website.name);
          setIsPublished(website.published);
          setShowPreview(true);
        } catch (error) {
          console.error('Error fetching website:', error);
        } finally {
          setIsGenerating(false);
        }
      };
      
      fetchWebsite();
    }
  }, [id]);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    
    try {
      // Call AI API to generate website
      const response = await aiAPI.generateWebsite(prompt);
      const generatedHtml = response.data.content;
      
      setHtmlContent(generatedHtml);
      setWebsiteName('Generated Website');
      setShowPreview(true);
    } catch (error) {
      console.error('Error generating website:', error);
      alert('Failed to generate website. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleElementClick = (element) => {
    setSelectedElement(element);
    setShowErrorFixer(true);
  };

  const handleTextElementClick = (elementId, text) => {
    setIsEditing(true);
    setEditText(text);
    setEditElementId(elementId);
  };

  const handleFixError = async () => {
    if (!selectedElement || !errorDescription) return;
    
    try {
      // Call AI API to fix error
      const response = await aiAPI.fixElement(
        selectedElement.outerHTML,
        errorDescription
      );
      const fixedHtml = response.data.content;
      
      setHtmlContent(fixedHtml);
      setShowErrorFixer(false);
      setSelectedElement(null);
      setErrorDescription('');
    } catch (error) {
      console.error('Error fixing issue:', error);
      alert('Failed to fix the issue. Please try again.');
    }
  };

  const handlePublish = async () => {
    try {
      if (id) {
        // Publish existing website
        await websiteAPI.publishWebsite(id);
      } else {
        // Create and publish new website
        const websiteData = {
          name: websiteName || 'Generated Website',
          prompt,
          content: htmlContent,
        };
        await websiteAPI.createWebsite(websiteData);
      }
      
      setIsPublished(true);
      alert('Website published successfully!');
    } catch (error) {
      console.error('Error publishing website:', error);
      alert('Failed to publish website. Please try again.');
    }
  };

  const handleTextEdit = async () => {
    if (!editElementId || !editText) return;
    
    try {
      // Update website content
      const updatedContent = htmlContent.replace(
        new RegExp(`(<[^>]+id="${editElementId}"[^>]*>)(.*?)(<[^>]+>)`, 's'),
        `$1${editText}$3`
      );
      
      setHtmlContent(updatedContent);
      
      // If this is an existing website, update it in the database
      if (id) {
        await websiteAPI.updateWebsite(id, {
          content: updatedContent
        });
      }
      
      setIsEditing(false);
      setEditText('');
      setEditElementId(null);
    } catch (error) {
      console.error('Error updating text:', error);
      alert('Failed to update text. Please try again.');
    }
  };

  return (
    <div className="builder-container">
      {/* Background Animation */}
      <div className="builder-background">
        {[...Array(15)].map((_, i) => (
          <div 
            key={i}
            className="bg-blob"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              width: `${Math.random() * 300 + 50}px`,
              height: `${Math.random() * 300 + 50}px`,
              backgroundColor: `hsl(${Math.random() * 360}, 70%, 60%)`,
              animationDuration: `${Math.random() * 20 + 10}s`,
              animationDelay: `${Math.random() * 5}s`,
            }}
          />
        ))}
      </div>
      
      {/* Header */}
      <header className="builder-header">
        <button className="back-btn" onClick={() => navigate('/dashboard')}>
          <span className="back-icon">←</span> Back to Dashboard
        </button>
        
        <div className="header-actions">
          <div className="credits-display">
            <span className="credits-icon">◆</span>
            <span>{localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).credits : 0} credits</span>
          </div>
          
          {id && (
            <button
              className={`publish-btn ${isPublished ? 'published' : ''}`}
              onClick={handlePublish}
            >
              {isPublished ? 'Published' : 'Publish Website'}
            </button>
          )}
        </div>
      </header>
      
      {/* Main Content */}
      <main className="builder-main">
        {!showPreview ? (
          <div className="prompt-container">
            <h1 className="prompt-title">Describe the website you want to build</h1>
            <p className="prompt-subtitle">Our AI will generate a complete website based on your description</p>
            
            <div className="prompt-input-container">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. A modern portfolio website for a graphic designer with a dark theme and smooth animations"
                className="prompt-input"
                rows={4}
              />
              <button 
                className="generate-btn"
                onClick={handleGenerate}
                disabled={!prompt.trim() || isGenerating}
              >
                {isGenerating ? (
                  <span className="btn-spinner"></span>
                ) : (
                  'Generate Website'
                )}
              </button>
            </div>
            
            <div className="prompt-examples">
              <p>Try these examples:</p>
              <div className="example-tags">
                {[
                  'Portfolio Website',
                  'Restaurant Menu',
                  'E-commerce Store',
                  'Blog',
                  'Landing Page'
                ].map((example, i) => (
                  <button 
                    key={i}
                    className="example-tag"
                    onClick={() => setPrompt(`A modern ${example.toLowerCase()} with responsive design`)}
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="preview-container">
            <div className="builder-sidebar">
              <div className="sidebar-section">
                <h3>Your Prompt</h3>
                <div className="prompt-display">{prompt}</div>
                <button 
                  className="edit-prompt-btn"
                  onClick={() => setShowPreview(false)}
                >
                  Edit Prompt
                </button>
              </div>
              
              <div className="sidebar-section">
                <h3>Website Actions</h3>
                <div className="action-buttons">
                  <button className="action-btn">Add Section</button>
                  <button className="action-btn">Change Theme</button>
                  <button className="action-btn">Add Images</button>
                </div>
              </div>
              
              <div className="sidebar-section">
                <h3>AI Assistants</h3>
                <div className="assistants-grid">
                  {[
                    { name: 'Chat Bot', desc: 'Add conversational AI' },
                    { name: 'Form Builder', desc: 'Create smart forms' },
                    { name: 'Content Writer', desc: 'Generate text content' }
                  ].map((assistant, i) => (
                    <div key={i} className="assistant-card">
                      <h4>{assistant.name}</h4>
                      <p>{assistant.desc}</p>
                      <button className="add-assistant-btn">Add</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="preview-panel">
              <div className="preview-header">
                <h3>{websiteName}</h3>
                <div className="preview-actions">
                  <button className="preview-action-btn">Desktop</button>
                  <button className="preview-action-btn">Mobile</button>
                </div>
              </div>
              
              <div className="preview-iframe-container">
                <iframe
                  ref={previewRef}
                  title="Website Preview"
                  className="preview-iframe"
                  srcDoc={htmlContent}
                  sandbox="allow-same-origin allow-scripts"
                />
              </div>
              
              <div className="preview-instructions">
                <p>Click on any element to edit or fix issues</p>
              </div>
            </div>
          </div>
        )}
      </main>
      
      {/* Error Fixer Modal */}
      {showErrorFixer && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Fix Element Issue</h3>
            <p>Describe the issue with the selected element:</p>
            
            <div className="selected-element">
              <div className="element-preview"></div>
              <code>{selectedElement?.outerHTML.substring(0, 100)}...</code>
            </div>
            
            <textarea
              value={errorDescription}
              onChange={(e) => setErrorDescription(e.target.value)}
              placeholder="e.g., The text is too small, The color doesn't match, Make this a button instead of text..."
              className="error-description"
              rows={4}
            />
            
            <div className="modal-actions">
              <button 
                className="cancel-btn"
                onClick={() => {
                  setShowErrorFixer(false);
                  setSelectedElement(null);
                  setErrorDescription('');
                }}
              >
                Cancel
              </button>
              <button 
                className="fix-btn"
                onClick={handleFixError}
                disabled={!errorDescription.trim()}
              >
                Fix Issue
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Text Editor Modal */}
      {isEditing && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Edit Text</h3>
            
            <textarea
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              placeholder="Enter new text..."
              className="text-editor"
              rows={4}
            />
            
            <div className="modal-actions">
              <button 
                className="cancel-btn"
                onClick={() => {
                  setIsEditing(false);
                  setEditText('');
                  setEditElementId(null);
                }}
              >
                Cancel
              </button>
              <button 
                className="save-btn"
                onClick={handleTextEdit}
                disabled={!editText.trim()}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Loading Overlay */}
      {isGenerating && (
        <div className="loading-overlay">
          <div className="loading-content">
            <div className="loading-spinner"></div>
            <h3>Generating your website</h3>
            <p>This may take a few moments...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default BuilderPage;