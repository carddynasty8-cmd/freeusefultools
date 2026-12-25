/**
 * "What to do next" suggestions shown on each tool page, keyed by tool slug.
 * Write [[tool-slug]] where another tool should be linked: the link and the
 * tool's name are filled in from the registry.
 */
export const COMPANIONS: Record<string, string[]> = {
  // ───────────── Image Tools ─────────────
  "background-remover": [
    "Want the cut-out on a solid color instead of transparency? Save the PNG, then use [[png-to-jpg]] and choose a background color.",
    "Trim the empty space left around your subject with [[image-cropper]].",
  ],
  "image-compressor": [
    "If the picture is larger than it needs to be, reduce its pixel dimensions first with [[image-resizer]].",
    "Changing format can save space too: [[png-to-webp]] turns PNG images into smaller WEBP files.",
  ],
  "image-resizer": [
    "Need a smaller file without changing the dimensions? Use [[image-compressor]].",
    "Not sure which width and height keep the same shape? Work them out with [[aspect-ratio-calculator]].",
    "Resizing for print? [[dpi-calculator]] shows how many pixels a print size needs.",
  ],
  "image-cropper": [
    "After cropping, set exact pixel dimensions with [[image-resizer]].",
    "Cropping for a post or a story? [[social-media-resizer]] has the common sizes ready.",
  ],
  "background-blur": [
    "To remove a plain background completely instead of blurring it, use [[background-remover]].",
    "Finish the photo with [[image-frame-generator]] or a simple [[image-border]].",
  ],
  "image-converter": [
    "Reduce the file size after converting with [[image-compressor]].",
    "Starting from a PDF rather than an image? [[pdf-to-jpg]] turns its pages into JPG images.",
  ],
  "watermark-creator": [
    "Posting online? Fit the picture to a post or story size first with [[social-media-resizer]].",
    "Make large photos lighter to share with [[image-compressor]].",
  ],
  "rounded-corners": [
    "Add a colored edge around the picture with [[image-border]].",
    "Making a website icon? [[favicon-generator]] creates every size a site needs.",
  ],
  "image-border": [
    "For a mat and a decorative frame, try [[image-frame-generator]].",
    "Soften the corners of the picture first with [[rounded-corners]].",
  ],
  "color-replacement": [
    "Find the exact color you want to swap in with [[color-picker]].",
    "To make a plain background transparent instead of recoloring it, use [[background-remover]].",
  ],
  "dpi-calculator": [
    "Once you know the pixel size you need, set it with [[image-resizer]].",
    "Ready to print? [[printable-sheet-maker]] lays images out on A4 or Letter pages.",
  ],

  // ───────────── Design Tools ─────────────
  "color-palette-generator": [
    "Blend your palette colors into a background with [[gradient-generator]].",
    "Need a color in another notation? [[hex-rgb-hsl-converter]] switches between HEX, RGB and HSL.",
  ],
  "gradient-generator": [
    "Choose colors that sit well together first with [[color-palette-generator]].",
    "Carry the same colors into a repeating design with [[pattern-generator]].",
  ],
  "color-picker": [
    "Build a full scheme around your color with [[color-palette-generator]].",
    "Already have a color code? Convert it with [[hex-rgb-hsl-converter]].",
  ],
  "hex-rgb-hsl-converter": [
    "Don't have a code yet? Choose a color, or sample one from an image, with [[color-picker]].",
    "Find colors that match it with [[color-palette-generator]].",
  ],
  "font-pairing": [
    "Choose colors to go with your type using [[color-palette-generator]].",
    "Turn a heading into a vector graphic with [[text-to-svg]].",
  ],
  "favicon-generator": [
    "Icons are square, so crop your logo to a square first with [[image-cropper]].",
    "Remove a plain background so the icon is transparent with [[background-remover]].",
  ],
  "svg-to-png": [
    "Change colors, size or rotation before converting with [[svg-editor]].",
    "Need another format afterwards? [[png-to-jpg]] and [[png-to-webp]] convert the PNG.",
  ],
  "text-to-svg": [
    "Recolor or rotate the finished graphic with [[svg-editor]].",
    "Looking for typefaces that work together on a page? Browse [[font-pairing]].",
  ],
  "svg-editor": [
    "Export a PNG at exactly the size you need with [[svg-to-png]].",
    "Create a text graphic to edit with [[text-to-svg]].",
  ],

  // ───────────── Creator Tools ─────────────
  "sticker-sheet-maker": [
    "Cut plain backgrounds out of your artwork first with [[background-remover]].",
    "For plain photo pages without sticker borders or cut guides, use [[printable-sheet-maker]].",
  ],
  "pattern-generator": [
    "To repeat a whole picture in rows and columns, use [[image-tiling-generator]].",
    "Choose colors that go together with [[color-palette-generator]].",
  ],
  "photo-collage-maker": [
    "Crop each photo to the part you want first with [[image-cropper]].",
    "Sharing the collage online? Fit it to a post or story size with [[social-media-resizer]].",
  ],
  "image-tiling-generator": [
    "To build a pattern from shapes instead of a picture, use [[pattern-generator]].",
    "Printing the result? Check the size it will print at with [[dpi-calculator]].",
  ],
  "mockup-creator": [
    "Get your design to the right shape first with [[image-cropper]].",
    "Sharing the mockup? Fit it to a post size with [[social-media-resizer]].",
  ],
  "social-media-resizer": [
    "Need a size that isn't listed? Set any dimensions with [[image-resizer]].",
    "Add your name or logo before posting with [[watermark-creator]].",
  ],
  "printable-sheet-maker": [
    "Making stickers? [[sticker-sheet-maker]] adds borders and cut guides.",
    "Check that your images have enough pixels to print sharply with [[dpi-calculator]].",
  ],
  "image-frame-generator": [
    "For a simple colored edge instead of a frame, use [[image-border]].",
    "Arrange several photos together with [[photo-collage-maker]].",
  ],

  // ───────────── File Converters ─────────────
  "jpg-to-png": [
    "Going the other way? Use [[png-to-jpg]].",
    "PNG files are often larger than JPG files. Reduce them with [[image-compressor]].",
  ],
  "png-to-jpg": [
    "Going the other way? Use [[jpg-to-png]].",
    "For a small file that can keep transparency, try [[png-to-webp]].",
  ],
  "webp-converter": [
    "Only turning PNG files into WEBP? [[png-to-webp]] is set up for exactly that.",
    "To move between JPG, PNG and WEBP in one place, use [[image-converter]].",
  ],
  "png-to-webp": [
    "Need to turn a WEBP file back into JPG or PNG? Use [[webp-converter]].",
    "To keep the same format and reduce the size, use [[image-compressor]].",
  ],
  "image-to-pdf": [
    "Join the result with other documents using [[pdf-merger]].",
    "Need the images back out of a PDF? Use [[pdf-to-jpg]].",
  ],
  "pdf-to-jpg": [
    "Only need certain pages, still as a PDF? Pull them out with [[pdf-splitter]].",
    "Turn images back into one document with [[image-to-pdf]].",
  ],
  "pdf-merger": [
    "Take out the pages you don't need first with [[pdf-splitter]].",
    "Then try reducing the combined file with [[pdf-compressor]].",
  ],
  "pdf-splitter": [
    "Put pages back together in a new order with [[pdf-merger]].",
    "Only want to drop a few pages? [[delete-pdf-pages]] lets you tap them in a preview.",
    "Save pages as pictures instead with [[pdf-to-jpg]].",
  ],
  "pdf-compressor": [
    "Dropping pages you don't need with [[pdf-splitter]] makes the file smaller still.",
    "Combine several documents into one with [[pdf-merger]].",
  ],

  // ───────────── Utilities ─────────────
  "qr-code-generator": [
    "Need a product or inventory code instead? Use [[barcode-generator]].",
    "Print several codes on one page with [[printable-sheet-maker]].",
  ],
  "barcode-generator": [
    "For links, Wi-Fi details or text, use [[qr-code-generator]].",
    "Print several labels on one page with [[printable-sheet-maker]].",
  ],
  "password-generator": [
    "Sharing Wi-Fi with guests? [[qr-code-generator]] turns a network name and password into a code they can scan.",
  ],
  "aspect-ratio-calculator": [
    "Apply the dimensions you worked out with [[image-resizer]].",
    "Cut a picture to a fixed shape with [[image-cropper]].",
  ],
  "file-size-calculator": [
    "File too big? Reduce pictures with [[image-compressor]] and documents with [[pdf-compressor]].",
  ],
  "unit-converter": [
    "Converting a print size into pixels? [[dpi-calculator]] works in inches, centimetres and millimetres.",
    "For increases, decreases and shares of a total, use [[percentage-calculator]].",
  ],
  "percentage-calculator": [
    "Scaling a width and height together? [[aspect-ratio-calculator]] keeps the proportions.",
    "Convert measurements with [[unit-converter]].",
    "Shopping in a sale? [[discount-calculator]] adds sales tax too.",
  ],
  "word-counter": [
    "Turning a headline into a graphic? Try [[text-to-svg]].",
    "Change capital letters in one go with [[case-converter]].",
  ],

  // ───────────── Privacy and quick image edits ─────────────
  "metadata-remover": [
    "Make the clean photo lighter to send with [[image-compressor]].",
    "Cut out anything you would rather not show with [[image-cropper]].",
  ],
  "black-and-white-image": [
    "Finish the picture with [[image-frame-generator]] or a simple [[image-border]].",
    "For a negative instead, use [[invert-image-colors]].",
  ],
  "invert-image-colors": [
    "Need a logo without its background first? Use [[background-remover]].",
    "For shades of grey instead of opposite colors, use [[black-and-white-image]].",
  ],
  "flip-image": [
    "Trim the picture afterwards with [[image-cropper]], which can also rotate it by 90°.",
    "Sharing a photo online? Take out its hidden location details with [[metadata-remover]].",
  ],

  // ───────────── PDF pages ─────────────
  "rotate-pdf": [
    "Remove pages you don't need with [[delete-pdf-pages]].",
    "Put several documents together with [[pdf-merger]].",
  ],
  "delete-pdf-pages": [
    "To save some pages as their own file instead, use [[pdf-splitter]].",
    "Number the pages that are left with [[pdf-page-numbers]].",
  ],
  "pdf-page-numbers": [
    "Join your documents first with [[pdf-merger]] so the numbers run through the whole file.",
    "Pages facing the wrong way? Fix them with [[rotate-pdf]].",
  ],

  // ───────────── Text and data ─────────────
  "json-formatter": [
    "Need to send JSON inside a link or a header? Encode it with [[base64-encoder-decoder]] or [[url-encoder-decoder]].",
    "Want the data in a spreadsheet? Turn it into a CSV file with [[csv-json-converter]].",
    "See what changed between two versions with [[text-compare]].",
  ],
  "base64-encoder-decoder": [
    "Putting text into a web address? Use [[url-encoder-decoder]].",
    "Check that a file arrived unchanged with [[hash-generator]].",
  ],
  "url-encoder-decoder": [
    "Turn the finished link into a code people can scan with [[qr-code-generator]].",
    "For data that must travel as plain text, use [[base64-encoder-decoder]].",
  ],
  "hash-generator": [
    "Need a strong password rather than a checksum? Use [[password-generator]].",
    "Turn text or a small file into plain text with [[base64-encoder-decoder]].",
  ],
  "case-converter": [
    "Check the length of your text with [[word-counter]].",
    "Tidy a list before converting it with [[duplicate-line-remover]].",
  ],
  "text-compare": [
    "Comparing data? Tidy both versions first with [[json-formatter]] so matching lines line up.",
    "Count the words in each version with [[word-counter]].",
  ],
  "lorem-ipsum-generator": [
    "Check how many words and characters you made with [[word-counter]].",
    "Choosing typefaces for the layout? Try [[font-pairing]].",
  ],
  "duplicate-line-remover": [
    "Change the capitalization of the whole list with [[case-converter]].",
    "See exactly which lines changed with [[text-compare]].",
  ],

  // ───────────── Everyday calculators ─────────────
  "discount-calculator": [
    "For price increases and shares of a total, use [[percentage-calculator]].",
    "Eating out? Work out the tip and each person's share with [[tip-calculator]].",
  ],
  "date-calculator": [
    "Planning across countries? Check the hour in each city with [[time-zone-converter]].",
    "Convert the result into other measurements with [[unit-converter]].",
  ],
  "time-zone-converter": [
    "Count the days until the meeting or deadline with [[date-calculator]].",
  ],

  // ───────────── High-demand additions ─────────────
  "tip-calculator": [
    "Paying a sale price? [[discount-calculator]] takes the percent off and adds sales tax.",
    "For any other share or percentage change, use [[percentage-calculator]].",
  ],
  "csv-json-converter": [
    "Check or tidy the JSON you made with [[json-formatter]].",
    "Clear repeated rows from a list before converting it with [[duplicate-line-remover]].",
  ],
  "markdown-converter": [
    "Check the length and reading time of your writing with [[word-counter]].",
    "See what changed between two drafts with [[text-compare]].",
  ],
  "meme-generator": [
    "Fit the meme to a post or story size with [[social-media-resizer]].",
    "Trim the picture first with [[image-cropper]], and hide anything private with [[image-redactor]].",
  ],
  "image-redactor": [
    "Photos can also carry hidden location and camera details. Remove them with [[metadata-remover]].",
    "Cut the picture down to the part you want to share with [[image-cropper]].",
  ],

  // ───────────── Money, health and time calculators ─────────────
  "mortgage-calculator": [
    "See how the money you keep could grow with [[compound-interest-calculator]].",
    "Check what you earn each month before choosing a payment with [[salary-calculator]].",
  ],
  "compound-interest-calculator": [
    "Borrowing rather than saving? Work out the payments with [[mortgage-calculator]].",
    "For a one-off rise or fall between two amounts, use [[percentage-calculator]].",
  ],
  "bmi-calculator": [
    "Switch between kilograms and pounds, or centimetres and feet, with [[unit-converter]].",
    "Work out an exact age from a date of birth with [[date-calculator]].",
  ],
  "sales-tax-calculator": [
    "Buying something on sale? [[discount-calculator]] takes the percent off first, then adds the tax.",
    "Charging a customer? [[invoice-generator]] adds the tax and makes a PDF invoice.",
  ],
  "salary-calculator": [
    "Paid by the hour? Add up a week of shifts with [[hours-calculator]].",
    "See what a regular amount set aside could grow to with [[compound-interest-calculator]].",
  ],
  "hours-calculator": [
    "Turn your hourly pay into a monthly or yearly figure with [[salary-calculator]].",
    "Billing a client for the hours? Make the PDF with [[invoice-generator]].",
  ],

  // ───────────── More PDF tools ─────────────
  "sign-pdf": [
    "Need to send several signed documents as one file? Join them with [[pdf-merger]].",
    "Make the signed file smaller to email with [[pdf-compressor]].",
  ],
  "reorder-pdf-pages": [
    "Remove pages you do not need with [[delete-pdf-pages]].",
    "Turn sideways pages the right way up with [[rotate-pdf]], then number them with [[pdf-page-numbers]].",
  ],
  "pdf-to-text": [
    "Check the length and reading time of the text with [[word-counter]].",
    "Compare the text of two versions of a document with [[text-compare]].",
  ],
  "invoice-generator": [
    "Billing by the hour? Add up the time first with [[hours-calculator]].",
    "Check a tax amount on its own with [[sales-tax-calculator]], or add your signature with [[sign-pdf]].",
  ],

  // ───────────── More image and design tools ─────────────
  "circle-crop": [
    "For a square with softened corners instead of a full circle, use [[rounded-corners]].",
    "Remove a plain backdrop from the photo first with [[background-remover]].",
  ],
  "exif-viewer": [
    "Take the location and camera details out before sharing with [[metadata-remover]].",
    "Hide a face or an address in the picture itself with [[image-redactor]].",
  ],
  "contrast-checker": [
    "Build a set of colors that work together with [[color-palette-generator]].",
    "Need the color in RGB or HSL? Switch notation with [[hex-rgb-hsl-converter]].",
  ],
  "box-shadow-generator": [
    "Give the box a blended background with [[gradient-generator]].",
    "Check that text on the box is readable with [[contrast-checker]].",
  ],

  // ───────────── More utilities ─────────────
  "qr-code-reader": [
    "Make a QR code of your own for a link, text or Wi-Fi with [[qr-code-generator]].",
    "Crop a busy photo down to just the code first with [[image-cropper]].",
  ],
  "random-number-generator": [
    "Need random letters and symbols instead? Use [[password-generator]].",
    "For random IDs that never repeat, use [[uuid-generator]].",
  ],

  // ───────────── More text and data tools ─────────────
  "uuid-generator": [
    "Make a fingerprint of text or a file instead with [[hash-generator]].",
    "Need a random secret rather than an ID? Use [[password-generator]].",
  ],
  "timestamp-converter": [
    "Count the days between two dates with [[date-calculator]].",
    "See the same moment in other cities with [[time-zone-converter]].",
  ],
  "regex-tester": [
    "Tidy a list before or after matching with [[duplicate-line-remover]].",
    "See exactly what a replacement changed with [[text-compare]].",
  ],
  "jwt-decoder": [
    "Format or check the decoded JSON with [[json-formatter]].",
    "Decode other Base64 text with [[base64-encoder-decoder]], or convert a token's dates with [[timestamp-converter]].",
  ],
};
