// SPA Navigation System - Dynamic Content Loading
// This script intercepts navigation clicks and loads content via AJAX instead of full page reloads

(function() {
    'use strict';

    // Configuration
    const config = {
        contentWrapper: '.content-wrapper',
        pageTitle: '.page-title',
        navItems: '.nav-item',
        loadingClass: 'spa-loading',
        transitionDuration: 300
    };

    // State management
    let isLoading = false;
    let currentPath = window.location.pathname;

    // Initialize SPA navigation
    function initSPANavigation() {
        console.log('🚀 Initializing SPA Navigation...');

        // Intercept all navigation clicks
        interceptNavigationClicks();

        // Handle browser back/forward buttons
        window.addEventListener('popstate', handlePopState);

        console.log('✅ SPA Navigation initialized');
    }

    // Intercept clicks on navigation links
    function interceptNavigationClicks() {
        document.addEventListener('click', function(e) {
            // Find the closest anchor tag
            const link = e.target.closest('a.nav-item');

            if (link && link.href) {
                // Check if it's an internal link
                const url = new URL(link.href);
                if (url.origin === window.location.origin) {
                    e.preventDefault();
                    const path = url.pathname + url.search;
                    navigateToPage(path);
                }
            }
        });
    }

    // Navigate to a new page
    async function navigateToPage(path, pushState = true) {
        if (isLoading || path === currentPath) {
            return;
        }

        console.log(`📍 Navigating to: ${path}`);

        isLoading = true;
        showLoadingState();

        try {
            // Fetch the new page content
            const response = await fetch(path, {
                headers: {
                    'X-Requested-With': 'XMLHttpRequest' // Mark as AJAX request
                }
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const html = await response.text();

            // Parse the HTML response
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, 'text/html');

            // Extract the content
            const newContent = doc.querySelector(config.contentWrapper);
            const newPageTitle = doc.querySelector(config.pageTitle);
            const documentTitle = doc.querySelector('title');

            if (newContent) {
                // Fade out current content
                await fadeOut(document.querySelector(config.contentWrapper));

                // Update content
                document.querySelector(config.contentWrapper).innerHTML = newContent.innerHTML;

                // Update page title
                if (newPageTitle) {
                    document.querySelector(config.pageTitle).textContent = newPageTitle.textContent;
                }

                // Update document title
                if (documentTitle) {
                    document.title = documentTitle.textContent;
                }

                // Update active navigation state
                updateActiveNavigation(path);

                // Update browser history
                if (pushState) {
                    window.history.pushState({ path }, '', path);
                }

                // Update current path
                currentPath = path;

                // Fade in new content
                await fadeIn(document.querySelector(config.contentWrapper));

                // Re-execute any inline scripts from the new content
                executeScripts(newContent);

                // Load page-specific external scripts
                await loadPageScripts(doc);

                // Scroll to top
                window.scrollTo({ top: 0, behavior: 'smooth' });

                console.log('✅ Navigation complete');
            } else {
                console.error('❌ Content wrapper not found in response');
                // Fallback to full page load
                window.location.href = path;
            }

        } catch (error) {
            console.error('❌ Navigation failed:', error);
            // Fallback to full page load on error
            window.location.href = path;
        } finally {
            isLoading = false;
            hideLoadingState();
        }
    }

    // Handle browser back/forward buttons
    function handlePopState(event) {
        if (event.state && event.state.path) {
            navigateToPage(event.state.path, false);
        }
    }

    // Update active navigation item
    function updateActiveNavigation(path) {
        const navItems = document.querySelectorAll(config.navItems);
        navItems.forEach(item => {
            const itemPath = new URL(item.href).pathname;
            if (path.startsWith(itemPath) && itemPath !== '/') {
                item.classList.add('active');
            } else if (itemPath === '/' && path === '/') {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
    }

    // Execute scripts from loaded content
    function executeScripts(content) {
        const scripts = content.querySelectorAll('script');
        scripts.forEach(oldScript => {
            const newScript = document.createElement('script');
            Array.from(oldScript.attributes).forEach(attr => {
                newScript.setAttribute(attr.name, attr.value);
            });
            newScript.textContent = oldScript.textContent;
            document.body.appendChild(newScript);
            document.body.removeChild(newScript);
        });
    }

    // Load page-specific external scripts
    async function loadPageScripts(doc) {
        // Get scripts from the extra_js block
        const scriptElements = doc.querySelectorAll('script[src]');
        const loadedScripts = new Set();

        // Get currently loaded scripts
        document.querySelectorAll('script[src]').forEach(script => {
            const src = script.getAttribute('src');
            if (src) loadedScripts.add(src.split('?')[0]); // Remove query params
        });

        // Load new scripts that aren't already loaded
        const scriptPromises = [];
        scriptElements.forEach(scriptEl => {
            const src = scriptEl.getAttribute('src');
            if (src && !src.includes('bootstrap') && !src.includes('spa-navigation')) {
                const baseSrc = src.split('?')[0];

                // Remove old version of the same script
                const existingScripts = document.querySelectorAll(`script[src^="${baseSrc}"]`);
                existingScripts.forEach(s => s.remove());

                // Load new script
                const promise = new Promise((resolve, reject) => {
                    const newScript = document.createElement('script');
                    newScript.src = src;
                    newScript.onload = resolve;
                    newScript.onerror = reject;
                    document.body.appendChild(newScript);
                });
                scriptPromises.push(promise);
            }
        });

        await Promise.all(scriptPromises);
    }

    // Show loading state
    function showLoadingState() {
        document.body.classList.add(config.loadingClass);

        // Add loading overlay
        if (!document.getElementById('spa-loading-overlay')) {
            const overlay = document.createElement('div');
            overlay.id = 'spa-loading-overlay';
            overlay.className = 'spa-loading-overlay';
            overlay.innerHTML = `
                <div class="spa-loading-spinner">
                    <div class="spinner"></div>
                    <p>Loading...</p>
                </div>
            `;
            document.body.appendChild(overlay);
        }
    }

    // Hide loading state
    function hideLoadingState() {
        document.body.classList.remove(config.loadingClass);

        const overlay = document.getElementById('spa-loading-overlay');
        if (overlay) {
            overlay.remove();
        }
    }

    // Fade out animation
    function fadeOut(element) {
        return new Promise(resolve => {
            element.style.transition = `opacity ${config.transitionDuration}ms ease-out`;
            element.style.opacity = '0';
            setTimeout(resolve, config.transitionDuration);
        });
    }

    // Fade in animation
    function fadeIn(element) {
        return new Promise(resolve => {
            element.style.opacity = '0';
            element.style.transition = `opacity ${config.transitionDuration}ms ease-in`;
            setTimeout(() => {
                element.style.opacity = '1';
                setTimeout(resolve, config.transitionDuration);
            }, 50);
        });
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSPANavigation);
    } else {
        initSPANavigation();
    }

    // Store initial state
    window.history.replaceState({ path: window.location.pathname }, '', window.location.pathname);

    // Expose navigate function globally for programmatic navigation
    window.navigateTo = navigateToPage;

})();
