# Advanced Font Previewer

A powerful, single-page web application for designers and developers to discover, preview, and compare Google Fonts in a real-time, highly-customizable environment.

🌐 **Live Demo & Screenshot**  
➡️ View Live Site Here (https://font-previewer-bro.vercel.app/)  
![alt text](/res/image/image.png)  
(Replace with a path to your screenshot)

---

## Features

🚀 **Dynamic Font Library** – Fetches and displays a comprehensive list of fonts directly from the Google Fonts API.  
✨ **Live Interactive Preview** – Instantly see changes by typing custom text and adjusting font properties.  
🎨 **Warm Light/Dark Themes** – Switch between two custom-built, eye-pleasing warm themes for comfortable viewing.  
💾 **Full State Persistence** – Remembers your theme, custom text, favorites, and other settings using local storage.  
🔍 **Advanced Search & Filtering** – Quickly find fonts with a live search, category checkboxes, and multiple sorting options (Popularity, Trending, Newest, Alphabetical).  
📄 **Performance-First Pagination** – Efficiently browse hundreds of fonts without browser slowdowns.  
💅 **Comprehensive Font Controls** – Fine-tune the preview with sliders for font size and dropdowns for all available font weights and variants (e.g., italic).  
🖼️ **Realistic Layout Demo** – Preview fonts in a practical, pre-styled landing page modal to see how they behave in a real-world layout.  
🔣 **Glyph Viewer** – Inspect the full character set for any font in a dedicated modal.  
⚖️ **Font Comparison Tool** – Select two or more fonts to view them side-by-side for a direct comparison.  
⭐ **Favorites System** – Mark any font as a "favorite" and have it saved for your next session.  
🔗 **Shareable Links & State Management** – Generate a URL to share your current preview or import/export your entire settings profile as a JSON file.  
⌨️ **Keyboard Shortcuts** – Press `/` to jump directly to the search bar.  
🔽 **One-Click Download** – A dedicated button on each font card links directly to the official Google Fonts page for easy downloading.

---

## How to Use

### Finding Fonts:
- Use the **Search bar** to filter fonts by name.  
- Use the **Sort by** dropdown to reorder the font list.  
- Check or uncheck **Categories** in the sidebar to narrow your search.  
- Use the **Pagination controls** at the bottom to navigate through the results.

### Customizing the Preview:
- Type any text into the **large preview text input** at the top of the main panel.  
- On any font card, use the **Size slider** and **Weight dropdown** to see instant changes.  
- In the **Settings panel**, choose to preview fonts as a Paragraph, Heading, or a UI Card component.

### Using the Tools:
- **Favorite**: Click the ⭐ button to save a font.  
- **Compare**: Click the ✅ button to add a font to the compare list. Click the "Compare" button at the top to open the comparison modal.  
- **Layout Demo**: Click the "Layout Demo" button to see the font applied to a sample webpage layout.  
- **Download**: Click the "Download Font" button to open the official Google Fonts page, where you can download the font family.

---

## Technical Details

### Dependencies
All processing is done client-side. The core libraries and APIs are loaded via CDN:
- **Bootstrap 5** – For the responsive layout, components, and styling (CSS, JS).  
- **Bootstrap Icons** – For all UI icons.  
- **Google Fonts Developer API** – To fetch the font list and metadata.

---

### ⚠️ API Key Requirement

This application requires a free **Google Fonts Developer API key** to function.  
You must obtain a key from the [Google Cloud Console](https://console.cloud.google.com/).  
Place your key in the `API_KEY` constant at the top of the `<script>` section in the HTML file.  
The application will display a prominent error message until the key is correctly set.

---

### Browser Support

Works in all modern evergreen browsers:
- Chrome (latest)  
- Firefox (latest)  
- Edge (latest)  
- Safari (latest)

---

### Limitations

- Purely client-side operation; no data is sent to a server (except for the API request to Google).  
- Font loading speed is dependent on the user's network connection.

---

## Deployment

This is a static website. No backend or build steps are required:
- Deploy the single `index.html` file to any static hosting provider (Vercel, Netlify, GitHub Pages, etc.).  
- Ensure your hosting provider can serve the HTML file correctly.

---

## License

This project is open source and available under the MIT License.

---

## Credits

- **Google Fonts** – For providing the incredible font library and the Developer API.  
- **Bootstrap** – The world's most popular front-end open source toolkit.
