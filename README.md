# Bookmark Hub

A Chrome extension that provides quick and easy access to your bookmarks and browsing history through a clean, modern popup interface.

## Features

- **Favorites Grid**: Displays bookmarks from your "Favorites" folder in a visual grid layout
- **Recent Pages**: Shows your 10 most recently visited pages
- **All Bookmarks**: Browse through all your bookmarks and folders with a hierarchical view
- **Modern UI**: Clean, responsive design with smooth interactions

## Installation

### From Source

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right corner
4. Click "Load unpacked" and select the project folder
5. The extension will be installed and ready to use

### Permissions

This extension requires the following permissions:

- `bookmarks`: To read and display your bookmarks
- `history`: To show your recent browsing history
- `favicon`: To display website icons

## Usage

1. Click the extension icon in your Chrome toolbar
2. The popup will open showing three main sections:
   - **Favorites**: A grid view of bookmarks from your "Favorites" folder
   - **Recent**: A list of your 10 most recently visited pages
   - **All**: A hierarchical view of all your bookmarks and folders

### Navigation

- Click on any bookmark to open it in a new tab
- In the "All" tab, click on folders to navigate into them
- Use the "Back" button to return to the previous folder level
- Switch between "Recent" and "All" tabs using the tab buttons

## File Structure

```
bookmark_hub/
├── manifest.json         # Extension configuration
├── popup.html            # Main popup interface
├── popup.css             # Styling for the popup
├── popup.js              # Main functionality and logic
├── images/               # Extension icons
│   ├── icon-16.png
│   ├── icon-32.png
│   ├── icon-48.png
│   └── icon-128.png
├── README.md             # Project overview and documentation
└── LICENSE               # MIT License
```

## Browser Compatibility

- Chrome (Manifest V3)
- Other Chromium-based browsers (Comet, Edge, etc.)

## Version

Current version: 1.0.0

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

Copyright (c) 2025 Alexey Zhizhensky

## Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## Support

If you encounter any issues or have questions, please open an issue in the repository.
