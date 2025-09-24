# Personal Preference Rating Tool

A privacy-focused web application for rating personal sexual preferences with a granular scale. All data remains private in your browser with no backend or data collection.

## Features

- **Private & Secure**: All data stored locally in your browser, never sent to any server
- **Granular Rating System**: Six-level scale from "Hard Yes" to "Hard No"
- **Dual Perspective**: Rate both "Giving" and "Receiving" for each preference
- **CSV Export**: Download your ratings for personal use
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Easy Deployment**: Static site ready for GitHub Pages

## Rating Scale

- **Hard Yes** - Definitely interested, high enthusiasm
- **Soft Yes** - Generally interested, open to it
- **Curious** - Interested in trying or learning more
- **Skip / N/A** - Not applicable or prefer not to rate
- **Soft No** - Generally not interested
- **Hard No** - Definitely not interested, hard limit

## Usage

1. Open the application in your web browser
2. Browse through the list of preferences
3. Rate your interest level for both giving and receiving each activity
4. Your ratings are automatically saved in your browser
5. Export your complete ratings as a CSV file when needed

## Technical Details

- **Frontend**: Pure HTML5, CSS3, and vanilla JavaScript (ES6+)
- **Data Storage**: Browser localStorage API
- **Content**: JSON-based preference list
- **Hosting**: Designed for GitHub Pages (no build process required)

## File Structure

```
├── index.html              # Main application page
├── css/style.css          # All styling and responsive design
├── js/script.js           # Application logic and interactivity
├── data/preferences.json  # List of preferences to rate
└── README.md             # This documentation
```

## Privacy & Security

- **No Data Collection**: Nothing is ever sent to external servers
- **Local Storage Only**: All ratings stored in your browser's localStorage
- **No Analytics**: No tracking, cookies, or third-party scripts
- **Open Source**: All code is visible and auditable

## Deployment to GitHub Pages

1. Fork or clone this repository
2. Push your changes to the main branch
3. Go to repository Settings → Pages
4. Set source to "Deploy from a branch"
5. Select main branch and /(root) folder
6. Your site will be available at `https://username.github.io/repository-name/`

## Customization

### Adding New Preferences

Edit `data/preferences.json` and add new items with this structure:

```json
{
  "id": "unique_identifier",
  "name": "Display Name",
  "description": "Brief description for tooltip"
}
```

### Modifying the Rating Scale

Update the `RATING_SCALE` constant in `js/script.js` and corresponding CSS classes in `css/style.css`.

### Styling Changes

All visual customization can be done in `css/style.css`. The design uses CSS custom properties for easy color scheme modifications.

## Browser Compatibility

- Modern browsers supporting ES6+ features
- localStorage API support required
- CSS Grid and Flexbox support recommended

## License

This project is released under the MIT License. Feel free to use, modify, and distribute as needed.

## Contributing

Contributions welcome! Please ensure any new preferences added are:
- Consensual adult activities only
- Appropriately described
- Added with sensitivity to diverse users

## Disclaimer

This tool is for personal use and educational purposes. Always prioritize consent, communication, and safety in any intimate activities.