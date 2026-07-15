/**
 * Anatomy SVG Interactive Demo Script
 * Handles bone selection, hover effects, and display of bone information
 */

(function() {
  'use strict';

  // Store bone name mappings (loaded from bones.json)
  let boneNames = {};
  
  // Currently selected bone element
  let selectedBone = null;

  /**
   * Initialize the application when DOM is ready
   */
  document.addEventListener('DOMContentLoaded', function() {
    loadBoneNames();
    setupNavigation();
    setupBoneInteractions();
    logToConsole('Anatomy SVG Demo initialized');
  });

  /**
   * Load bone names from bones.json
   */
  async function loadBoneNames() {
    try {
      const response = await fetch('bones.json');
      if (!response.ok) {
        throw new Error('Failed to load bones.json');
      }
      const data = await response.json();
      boneNames = data.bones || {};
      logToConsole('Bone names loaded successfully');
    } catch (error) {
      console.error('Error loading bone names:', error);
      // Fallback: use empty object, will display IDs only
      boneNames = {};
    }
  }

  /**
   * Setup navigation tab switching
   */
  function setupNavigation() {
    const tabs = document.querySelectorAll('.nav-tab');
    
    tabs.forEach(tab => {
      tab.addEventListener('click', function() {
        // Remove active class from all tabs and containers
        tabs.forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.svg-container').forEach(c => c.classList.remove('active'));
        
        // Add active class to clicked tab
        this.classList.add('active');
        
        // Show corresponding SVG container
        const targetId = this.dataset.target;
        const targetContainer = document.getElementById(targetId);
        if (targetContainer) {
          targetContainer.classList.add('active');
          logToConsole(`Switched to: ${this.textContent}`);
        }
      });
    });
  }

  /**
   * Setup bone click and hover interactions for all SVGs
   */
  function setupBoneInteractions() {
    // Find all SVG elements in the document
    const svgs = document.querySelectorAll('svg');
    
    svgs.forEach(svg => {
      // Find all bone elements within this SVG
      const bones = svg.querySelectorAll('.bone');
      
      bones.forEach(bone => {
        // Add click event listener
        bone.addEventListener('click', handleBoneClick);
        
        // Add mouseenter for hover effect logging
        bone.addEventListener('mouseenter', handleBoneHover);
      });
    });
  }

  /**
   * Handle bone click event
   * @param {Event} event - Click event
   */
  function handleBoneClick(event) {
    event.preventDefault();
    event.stopPropagation();
    
    const boneElement = event.currentTarget;
    const boneId = boneElement.id;
    
    // Remove previous selection
    if (selectedBone && selectedBone !== boneElement) {
      selectedBone.classList.remove('selected');
    }
    
    // Toggle selection
    if (selectedBone === boneElement) {
      // Deselect if clicking the same bone
      boneElement.classList.remove('selected');
      selectedBone = null;
      updateInfoPanel(null, null);
    } else {
      // Select new bone
      boneElement.classList.add('selected');
      selectedBone = boneElement;
      
      // Get bone name from mapping or use ID
      const boneName = boneNames[boneId] || formatBoneId(boneId);
      
      // Update info panel
      updateInfoPanel(boneId, boneName);
      
      // Log to console
      logToConsole(`Selected bone: ${boneId} - ${boneName}`);
      console.log('Bone ID:', boneId);
      console.log('Bone Name:', boneName);
    }
  }

  /**
   * Handle bone hover event
   * @param {Event} event - Mouseenter event
   */
  function handleBoneHover(event) {
    const boneElement = event.currentTarget;
    const boneId = boneElement.id;
    const boneName = boneNames[boneId] || formatBoneId(boneId);
    
    // Only log if not already selected
    if (selectedBone !== boneElement) {
      logToConsole(`Hovering: ${boneId} - ${boneName}`, true);
    }
  }

  /**
   * Update the info panel with selected bone information
   * @param {string|null} boneId - The bone's ID
   * @param {string|null} boneName - The bone's display name
   */
  function updateInfoPanel(boneId, boneName) {
    const infoPanel = document.getElementById('info-panel');
    if (!infoPanel) return;
    
    if (boneId && boneName) {
      infoPanel.innerHTML = `
        <h2>Bone Selected</h2>
        <div class="bone-id" id="selected-bone-id">${boneId}</div>
        <div class="bone-name">${boneName}</div>
        <p class="instruction">Click another bone to select it, or click the same bone to deselect.</p>
      `;
    } else {
      infoPanel.innerHTML = `
        <h2>No Bone Selected</h2>
        <p class="instruction">Click on any anatomical structure to view its details.</p>
      `;
    }
  }

  /**
   * Format a bone ID into a readable name
   * @param {string} id - The bone ID (e.g., "frontal_bone")
   * @returns {string} Formatted name (e.g., "Frontal Bone")
   */
  function formatBoneId(id) {
    return id
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  /**
   * Log message to the on-page console display
   * @param {string} message - Message to log
   * @param {boolean} isHover - Whether this is a hover event (dimmed display)
   */
  function logToConsole(message, isHover = false) {
    const consoleOutput = document.getElementById('console-output');
    if (!consoleOutput) return;
    
    const timestamp = new Date().toLocaleTimeString();
    const entry = document.createElement('div');
    entry.className = 'log-entry' + (isHover ? ' hover' : '');
    entry.textContent = `[${timestamp}] ${message}`;
    
    if (isHover) {
      entry.style.opacity = '0.6';
    }
    
    consoleOutput.appendChild(entry);
    
    // Keep only last 10 entries
    const entries = consoleOutput.querySelectorAll('.log-entry');
    if (entries.length > 10) {
      entries[0].remove();
    }
    
    // Auto-scroll to bottom
    consoleOutput.scrollTop = consoleOutput.scrollHeight;
  }

  /**
   * Public API for external access
   */
  window.AnatomyDemo = {
    /**
     * Get currently selected bone ID
     * @returns {string|null}
     */
    getSelectedBoneId: function() {
      return selectedBone ? selectedBone.id : null;
    },
    
    /**
     * Get currently selected bone name
     * @returns {string|null}
     */
    getSelectedBoneName: function() {
      if (!selectedBone) return null;
      return boneNames[selectedBone.id] || formatBoneId(selectedBone.id);
    },
    
    /**
     * Programmatically select a bone by ID
     * @param {string} boneId - The bone ID to select
     */
    selectBone: function(boneId) {
      const bone = document.getElementById(boneId);
      if (bone) {
        bone.click();
      } else {
        console.warn(`Bone with ID "${boneId}" not found`);
      }
    },
    
    /**
     * Get all available bone IDs
     * @returns {string[]}
     */
    getAllBoneIds: function() {
      return Object.keys(boneNames);
    }
  };

})();
