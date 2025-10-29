// --- HELPER FUNCTIONS ---

const getFaviconUrl = (u) => {
  const url = new URL(chrome.runtime.getURL("/_favicon/"));
  url.searchParams.set("pageUrl", u);
  url.searchParams.set("size", "64");
  return url.toString();
};

const getHostname = (url) => {
  return new URL(url).hostname;
};

// --- RENDER FUNCTIONS ---

const renderFavorites = (bookmarks) => {
  const favoritesGrid = document.querySelector('.bookmarks-grid');
  if (!favoritesGrid) return;
  if (!bookmarks || bookmarks.length === 0) {
    favoritesGrid.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; color: #aaa; padding: 1rem;">"Favorites" folder not found or is empty.</p>';
    return;
  }

  for (const bookmark of bookmarks) {
    if (!bookmark.url) {
      continue;
    }

    const bookmarkItem = document.createElement('div');
    bookmarkItem.className = 'bookmark-item';
    bookmarkItem.title = `${bookmark.title}\n${bookmark.url}`; // Show URL on hover
    bookmarkItem.addEventListener('click', () => {
      chrome.tabs.create({ url: bookmark.url });
    });

    const faviconContainer = document.createElement('div');
    faviconContainer.className = 'favicon-container';

    const favicon = document.createElement('img');
    favicon.className = 'favicon';
    favicon.src = getFaviconUrl(bookmark.url);
    favicon.alt = ''; // Decorative image

    const bookmarkTitle = document.createElement('div');
    bookmarkTitle.className = 'bookmark-title';
    bookmarkTitle.textContent = bookmark.title;

    faviconContainer.appendChild(favicon);
    bookmarkItem.appendChild(faviconContainer);
    bookmarkItem.appendChild(bookmarkTitle);
    favoritesGrid.appendChild(bookmarkItem);
  }
};

const renderRecentPages = () => {
  const recentContainer = document.getElementById('recent-content');
  if (!recentContainer) return;

  // Clear any existing content
  recentContainer.innerHTML = '';

  chrome.history.search({ text: '', maxResults: 10 }, (historyItems) => {
    if (!historyItems || historyItems.length === 0) {
      recentContainer.innerHTML = '<p style="text-align: center; color: #aaa; padding: 1rem;">No recent history found.</p>';
      return;
    }

    for (const item of historyItems) {
      const listItem = document.createElement('div');
      listItem.className = 'bookmark-item-list';
      listItem.title = `${item.title}\n${item.url}`;
      listItem.addEventListener('click', () => {
        chrome.tabs.create({ url: item.url });
      });

      const favicon = document.createElement('img');
      favicon.className = 'bookmark-icon-placeholder'; // Re-using style for consistency
      favicon.src = getFaviconUrl(item.url);

      const info = document.createElement('div');
      info.className = 'bookmark-info';

      const title = document.createElement('div');
      title.className = 'bookmark-title-list';
      title.textContent = item.title || getHostname(item.url); // Use hostname if title is empty

      const url = document.createElement('div');
      url.className = 'bookmark-url';
      url.textContent = getHostname(item.url);

      info.append(title, url);
      listItem.append(favicon, info);
      recentContainer.appendChild(listItem);
    }
  });
};

let navigationStack = []; // To manage folder navigation
let allBookmarkNodes = []; // To store the initial list of all bookmarks/folders

const renderAllBookmarks = (nodes) => {
  const allContainer = document.getElementById('all-content');
  if (!allContainer) return;

  allContainer.innerHTML = '';

  if (!nodes || nodes.length === 0) {
    allContainer.innerHTML = '<p style="text-align: center; color: #aaa; padding: 1rem;">No bookmarks found.</p>';
    return;
  }

  // Add a "Back" button if we are not at the root level
  if (navigationStack.length > 0) {
    const backItem = document.createElement('div');
    backItem.className = 'bookmark-item-list back-button';
    backItem.innerHTML = `
      <div class="bookmark-icon-placeholder">
        <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#d9d9d9">
          <path d="M560-240 320-480l240-240 56 56-184 184 184 184-56 56Z"/>
        </svg>
      </div>
      <div class="bookmark-info">
        <div class="bookmark-title-list">Back</div>
      </div>
    `;
    backItem.addEventListener('click', () => {
      navigationStack.pop();
      const previousNodes = navigationStack.length > 0 ? navigationStack[navigationStack.length - 1] : allBookmarkNodes;
      renderAllBookmarks(previousNodes);
    });
    allContainer.appendChild(backItem);
  }

  for (const node of nodes) {
    const listItem = document.createElement('div');
    listItem.className = 'bookmark-item-list';
    listItem.title = node.title;

    const title = document.createElement('div');
    title.className = 'bookmark-title-list';
    title.textContent = node.title || (node.url ? getHostname(node.url) : 'Untitled Folder');

    const subtext = document.createElement('div');
    subtext.className = 'bookmark-url';

    const info = document.createElement('div');
    info.className = 'bookmark-info';

    let iconElement;

    if (node.url) {
      // It's a bookmark
      iconElement = document.createElement('img');
      iconElement.className = 'bookmark-icon-placeholder';
      listItem.addEventListener('click', () => chrome.tabs.create({ url: node.url }));
      listItem.title += `\n${node.url}`;
      iconElement.src = getFaviconUrl(node.url);
      subtext.textContent = getHostname(node.url);
    } else {
      // It's a folder
      listItem.addEventListener('click', () => {
        navigationStack.push(node.children);
        renderAllBookmarks(node.children);
      });

      iconElement = document.createElement('div'); // Use a div for inline SVG
      iconElement.className = 'bookmark-icon-placeholder';
      iconElement.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#d9d9d9">
          <path d="M160-160q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800h240l80 80h320q33 0 56.5 23.5T880-640v400q0 33-23.5 56.5T800-160H160Zm0-80h640v-400H447l-80-80H160v480Zm0 0v-480 480Z"/>
        </svg>
      `;
      const childCount = node.children ? node.children.length : 0;
      subtext.textContent = `${childCount} item${childCount !== 1 ? 's' : ''}`;
    }

    info.append(title, subtext);
    listItem.append(iconElement, info);
    allContainer.appendChild(listItem);
  }
};

// --- DATA PROCESSING FUNCTIONS ---

const processBookmarkTree = (bookmarkTreeNodes) => {
  let favoritesFolder = null;
  allBookmarkNodes = []; // Reset and populate

  const traverse = (nodes) => {
    for (const node of nodes) {
      if (!node.url && (!node.children || node.children.length == 0)) {
        continue;
      }
      // Add any node that is a bookmark or a non-empty folder

      // For the root level, we don't want to add the main "Bookmarks bar" etc. folders themselves,
      // just their content. We'll dive into them.
      if (node.parentId === '0' && node.children) {
        traverse(node.children);
      } else {
        // Check if the node is the "Favorites" folder
        if (favoritesFolder === null && node.children && node.title.toLowerCase() === 'favorites') {
          favoritesFolder = node;
        } else {
          allBookmarkNodes.push(node);
        }
      }
    }
  };

  traverse(bookmarkTreeNodes);

  // Render the favorites grid
  renderFavorites(favoritesFolder ? favoritesFolder.children : []);

  // Render all bookmarks and folders into the "All" tab
  renderAllBookmarks(allBookmarkNodes);
};

document.addEventListener('DOMContentLoaded', () => {
  const tabs = document.querySelectorAll('.tab');
  const tabContents = document.querySelectorAll('.bookmark-list');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      // Remove active class from all tabs and content
      tabs.forEach(t => t.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));

      // Add active class to the clicked tab
      tab.classList.add('active');

      // Add active class to the corresponding content
      const targetContentId = tab.getAttribute('data-target');
      const targetContent = document.getElementById(targetContentId);
      if (targetContent) {
        targetContent.classList.add('active');
      }
    });
  });

  // Initial Renders
  renderRecentPages();

  chrome.bookmarks.getTree((bookmarkTree) => {
    processBookmarkTree(bookmarkTree[0].children);
  });
});
